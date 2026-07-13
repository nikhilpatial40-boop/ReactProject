const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const auth = require("./middleware/auth");
const http = require("http");
const { Server } = require("socket.io");

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

mongoose.connect(process.env.MONGO_URL)
.then(() => console.log("MongoDB Connected"))
.catch((err) => console.log(err));

const clientSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  company: String,
  industry: String,
  status: { type: String, default: "Active" },
  address: String,
  notes: String,
  createdAt: { type: Date, default: Date.now }
});

const Client = mongoose.model("Client", clientSchema);

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  fullName: { type: String, default: "" },
  phone: { type: String, default: "" },
  bio: { type: String, default: "" },
  profilePicture: { type: String, default: "" }
});
const User = mongoose.model("User", userSchema);

const taskSchema = new mongoose.Schema({
  taskName: { type: String, required: true },
  client: { type: String, required: true },
  assignee: { type: String, required: true },
  priority: { type: String, required: true },
  status: { type: String, required: true },
  dueDate: { type: Date, required: true },
  description: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now }
});
const Task = mongoose.model("Task", taskSchema);

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  date: { type: Date, required: true },
  description: { type: String, default: "" },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now }
});
const Event = mongoose.model("Event", eventSchema);

const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});
const Message = mongoose.model("Message", messageSchema);

const notificationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, default: "info" },
  read: { type: Boolean, default: false },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now }
});
const Notification = mongoose.model("Notification", notificationSchema);

app.get("/", (req, res) => {
  res.send("Backend Running");
});

app.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Missing fields" });
    
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: "Email already in use" });
    
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    
    const newUser = new User({ email, password: passwordHash });
    const savedUser = await newUser.save();
    
    const token = jwt.sign({ id: savedUser._id }, process.env.JWT_SECRET || "default_secret");
    res.json({ token, user: { id: savedUser._id, email: savedUser.email } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Missing fields" });
    
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "Invalid credentials" });
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });
    
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || "default_secret");
    res.json({ token, user: { id: user._id, email: user.email } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/profile", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user).select("-password");
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch profile" });
  }
});

app.put("/profile", auth, async (req, res) => {
  try {
    const { fullName, email, phone, bio, profilePicture } = req.body;
    
    if (email) {
      const existing = await User.findOne({ email });
      if (existing && existing._id.toString() !== req.user) {
        return res.status(400).json({ error: "Email already in use" });
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user,
      { fullName, email, phone, bio, profilePicture },
      { new: true }
    ).select("-password");
    
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ error: "Failed to update profile" });
  }
});

app.post("/clients", auth, async (req, res) => {
  try {
    const client = new Client({
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      company: req.body.company,
      industry: req.body.industry,
      status: req.body.status,
      address: req.body.address,
      notes: req.body.notes
    });

    await client.save();

    // Create Notification
    const notification = new Notification({
      title: "New Client Added",
      message: `Client "${client.name}" has been successfully added to the system.`,
      type: "success",
      user: req.user
    });
    await notification.save();

    io.emit("receive_notification", notification);

    res.status(201).json(client);
  } catch (error) {
    res.status(500).json({ error: "Failed to create client" });
  }
});
app.get("/clients", auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || "";
    
    const query = {
      $or: [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ]
    };
    
    const totalClients = await Client.countDocuments(query);
    const clients = await Client.find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    res.json({
      clients,
      totalPages: Math.ceil(totalClients / limit),
      currentPage: page,
      totalClients
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch clients" });
  }
});
app.delete("/clients/:id", auth, async (req, res) => {

  await Client.findByIdAndDelete(req.params.id);

  res.json({
    message: "Client Deleted"
  });

});

app.put("/clients/:id", auth, async (req, res) => {
  try {
    const updatedClient = await Client.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updatedClient);
  } catch (error) {
    res.status(500).json({ error: "Failed to update client" });
  }
});

// Users Route for Assignee Dropdown
app.get("/users", auth, async (req, res) => {
  try {
    const users = await User.find().select("email fullName");
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// Tasks CRUD Routes
app.post("/tasks", auth, async (req, res) => {
  try {
    const task = new Task(req.body);
    await task.save();

    // Notify the user who created it (or you could notify the assignee)
    const notification = new Notification({
      title: "New Task Created",
      message: `Task "${task.taskName}" has been successfully created.`,
      type: "info",
      user: req.user // Notifying the creator
    });
    await notification.save();
    io.emit("receive_notification", notification);
    
    // Optional: Notify assignee if different from creator
    if (task.assignee && task.assignee !== req.user) {
      const assigneeNotification = new Notification({
        title: "New Task Assigned",
        message: `You have been assigned a new task: "${task.taskName}".`,
        type: "info",
        user: task.assignee
      });
      await assigneeNotification.save();
      io.emit("receive_notification", assigneeNotification);
    }

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: "Failed to create task" });
  }
});

app.get("/tasks", auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || "";
    
    const query = {
      $or: [
        { taskName: { $regex: search, $options: 'i' } }
      ]
    };
    
    const totalTasks = await Task.countDocuments(query);
    const tasks = await Task.find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    res.json({
      tasks,
      totalPages: Math.ceil(totalTasks / limit),
      currentPage: page,
      totalTasks
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
});

app.put("/tasks/:id", auth, async (req, res) => {
  try {
    const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ error: "Failed to update task" });
  }
});

app.delete("/tasks/:id", auth, async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: "Task Deleted" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete task" });
  }
});

// --- Events API ---
app.post("/events", auth, async (req, res) => {
  try {
    const event = new Event({ ...req.body, user: req.user });
    await event.save();
    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ error: "Failed to create event" });
  }
});

app.get("/events", auth, async (req, res) => {
  try {
    const events = await Event.find({ user: req.user }).sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch events" });
  }
});

app.delete("/events/:id", auth, async (req, res) => {
  try {
    await Event.findOneAndDelete({ _id: req.params.id, user: req.user });
    res.json({ message: "Event Deleted" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete event" });
  }
});

// --- Messages API ---
app.post("/messages", auth, async (req, res) => {
  try {
    const { receiverId, content } = req.body;
    let msg = new Message({ 
      sender: req.user, 
      receiver: receiverId, 
      content 
    });
    await msg.save();
    
    // Populate sender details for real-time display
    msg = await msg.populate("sender", "fullName email");
    
    // Broadcast the new message in real-time
    io.emit("receive_message", msg);
    
    res.status(201).json(msg);
  } catch (error) {
    res.status(500).json({ error: "Failed to create message" });
  }
});

app.get("/messages/:userId", auth, async (req, res) => {
  try {
    // Fetch top 50 messages to prevent overload
    const messages = await Message.find({
      $or: [
        { sender: req.user, receiver: req.params.userId },
        { sender: req.params.userId, receiver: req.user }
      ]
    })
    .sort({ createdAt: -1 })
    .limit(50)
    .populate("sender", "fullName email");
    
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

// Socket.io Connection Logic
io.on("connection", (socket) => {
  console.log("Client connected via WebSocket: ", socket.id);

  socket.on("disconnect", () => {
    console.log("Client disconnected: ", socket.id);
  });
});

app.put("/messages/:id/read", auth, async (req, res) => {
  try {
    const msg = await Message.findOneAndUpdate(
      { _id: req.params.id, user: req.user },
      { read: true },
      { new: true }
    );
    res.json(msg);
  } catch (error) {
    res.status(500).json({ error: "Failed to mark message read" });
  }
});

// --- Notifications API ---
app.post("/notifications", auth, async (req, res) => {
  try {
    const notif = new Notification({ ...req.body, user: req.user });
    await notif.save();
    res.status(201).json(notif);
  } catch (error) {
    res.status(500).json({ error: "Failed to create notification" });
  }
});

app.get("/notifications", auth, async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user }).sort({ createdAt: -1 });
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
});

app.put("/notifications/read-all", auth, async (req, res) => {
  try {
    await Notification.updateMany({ user: req.user, read: false }, { read: true });
    res.json({ message: "All notifications marked as read" });
  } catch (error) {
    res.status(500).json({ error: "Failed to mark all notifications read" });
  }
});

// --- Reports API ---
app.get("/reports/data", auth, async (req, res) => {
  try {
    const totalClients = await Client.countDocuments();
    const activeTasks = await Task.countDocuments({ status: { $ne: "Completed" } });
    
    // Calculate simple dummy revenue based on clients
    const totalRevenue = totalClients * 1250;
    
    // Simulate Client Satisfaction
    const satisfaction = (Math.random() * (5 - 4.2) + 4.2).toFixed(1);

    // Advanced Chart Data
    // 1. Revenue over time (Dummy data based on last 6 months)
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
    const revenueChartData = months.map((month, idx) => ({
      name: month,
      revenue: Math.floor(totalRevenue * (0.5 + Math.random() * 0.5)) + (idx * 500)
    }));

    // 2. Task Status Distribution
    const pendingCount = await Task.countDocuments({ status: "Pending" });
    const inProgressCount = await Task.countDocuments({ status: "In Progress" });
    const completedCount = await Task.countDocuments({ status: "Completed" });
    
    const taskStatusData = [
      { name: "Pending", value: pendingCount, color: "#f59e0b" },
      { name: "In Progress", value: inProgressCount, color: "#3b82f6" },
      { name: "Completed", value: completedCount, color: "#10b981" }
    ];

    // 3. Client Industry Distribution
    const clients = await Client.find({}, "industry");
    const industryCounts = {};
    clients.forEach(c => {
      const ind = c.industry || "Other";
      industryCounts[ind] = (industryCounts[ind] || 0) + 1;
    });
    
    const industryColors = ["#8b5cf6", "#ec4899", "#06b6d4", "#f43f5e", "#8b5cf6"];
    const industryData = Object.keys(industryCounts).map((key, idx) => ({
      name: key,
      value: industryCounts[key],
      color: industryColors[idx % industryColors.length]
    }));

    res.json({
      revenue: `$${totalRevenue.toLocaleString()}`,
      activeProjects: activeTasks,
      satisfaction: `${satisfaction}/5`,
      revenueGrowth: "+12.5% from last month",
      projectsGrowth: `+${Math.floor(activeTasks * 0.1)} new this week`,
      satisfactionSubtext: `Based on ${totalClients * 3 || 1} reviews`,
      revenueChartData,
      taskStatusData,
      industryData
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch reports data" });
  }
});

app.get("/dashboard/stats", auth, async (req, res) => {
  try {
    const range = req.query.range || "this_week";
    
    let startDate = new Date();
    let endDate = new Date();
    const day = startDate.getDay() || 7; 
    
    if (range === "last_week") {
      startDate.setHours(-24 * (day - 1 + 7), 0, 0, 0); 
      endDate = new Date(startDate);
      endDate.setHours(24 * 6 + 23, 59, 59, 999);
    } else {
      // this_week
      startDate.setHours(-24 * (day - 1), 0, 0, 0);
      endDate.setHours(23 + (24 * (7 - day)), 59, 59, 999);
    }

    const dateFilter = { createdAt: { $gte: startDate, $lte: endDate } };

    const totalClients = await Client.countDocuments(dateFilter);
    const completedTasks = await Task.countDocuments({ status: "Completed", ...dateFilter });
    const totalTasks = await Task.countDocuments(dateFilter);
    const pendingTasks = await Task.countDocuments({ status: "Pending", ...dateFilter });



    const tasksInRange = await Task.find(dateFilter);

    const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const chartDataMap = {};
    
    dayNames.forEach(d => {
      chartDataMap[d] = { day: d, completed: 0, pending: 0 };
    });

    tasksInRange.forEach(t => {
      const tDay = new Date(t.createdAt).getDay() || 7; // 1-7 (Mon-Sun)
      const dName = dayNames[tDay - 1];
      if (chartDataMap[dName]) {
        if (t.status === "Completed") chartDataMap[dName].completed += 1;
        if (t.status === "Pending" || t.status === "In Progress") chartDataMap[dName].pending += 1;
      }
    });

    const chartData = Object.values(chartDataMap);

    // Recent Activity Feed (Filtered by Date Range)
    const recentTasks = await Task.find(dateFilter).sort({ createdAt: -1 }).limit(4);
    const recentActivity = recentTasks.map(t => ({
      id: t._id,
      text: `Task "${t.taskName}" was created`,
      time: t.createdAt
    }));

    res.json({
      totalClients,
      completedTasks,
      totalTasks,
      pendingTasks,
      chartData,
      recentActivity
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch dashboard stats" });
  }
});
// --- Global Search API ---
app.get("/search", auth, async (req, res) => {
  try {
    const q = req.query.q || "";
    if (!q.trim()) return res.json({ clients: [], tasks: [] });

    const regex = new RegExp(q, "i");

    const clients = await Client.find({
      $or: [{ name: regex }, { email: regex }, { company: regex }]
    }).limit(5);

    const tasks = await Task.find({
      $or: [{ taskName: regex }, { description: regex }, { status: regex }]
    }).limit(5);

    res.json({ clients, tasks });
  } catch (error) {
    res.status(500).json({ error: "Failed to search" });
  }
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});