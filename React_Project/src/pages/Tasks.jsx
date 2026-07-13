import { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { FaSearch, FaFilter, FaPlus, FaEye, FaEdit, FaTrash, FaAngleLeft, FaAngleRight, FaFileExport, FaList, FaColumns } from "react-icons/fa";
import { motion } from "framer-motion";
import { exportToCSV } from "../utils/export";
import KanbanBoard from "../components/KanbanBoard";

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [clients, setClients] = useState([]);
  const [users, setUsers] = useState([]);
  
  // UI States
  const [viewMode, setViewMode] = useState("list"); // 'list', 'add', 'edit', 'view'
  const [viewFormat, setViewFormat] = useState("list"); // 'list', 'board'
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTasks, setTotalTasks] = useState(0);
  
  // Form State
  const [editId, setEditId] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, taskId: null });
  const [formData, setFormData] = useState({
    taskName: "",
    client: "",
    assignee: "",
    priority: "Medium",
    status: "Pending",
    dueDate: "",
    description: ""
  });

  useEffect(() => {
    fetchTasks();
  }, [currentPage, search, viewFormat]);

  useEffect(() => {
    fetchDropdownData();
  }, []);

  const fetchTasks = async () => {
    try {
      const limit = viewFormat === "board" ? 1000 : 7;
      const res = await axios.get(`http://localhost:5000/tasks?page=${currentPage}&limit=${limit}&search=${search}`);
      setTasks(res.data.tasks);
      setTotalPages(res.data.totalPages);
      setTotalTasks(res.data.totalTasks);
    } catch (error) {
      toast.error("Failed to fetch tasks");
    }
  };

  const fetchDropdownData = async () => {
    try {
      // Fetch users for assignee dropdown
      const usersRes = await axios.get("http://localhost:5000/users");
      setUsers(usersRes.data);
      
      // Fetch all clients (using a large limit) for client dropdown
      const clientsRes = await axios.get("http://localhost:5000/clients?limit=1000");
      setClients(clientsRes.data.clients || []);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    if (!formData.taskName.trim() || !formData.client || !formData.assignee || !formData.dueDate) {
      toast.error("Please fill in all required fields.");
      return false;
    }
    return true;
  };

  const saveTask = async () => {
    if (!validateForm()) return;
    try {
      if (editId) {
        await axios.put(`http://localhost:5000/tasks/${editId}`, formData);
        toast.success("Task updated successfully!");
      } else {
        await axios.post("http://localhost:5000/tasks", formData);
        toast.success("Task created successfully!");
      }
      setViewMode("list");
      fetchTasks();
    } catch (error) {
      toast.error("Failed to save task");
    }
  };

  const confirmDelete = async () => {
    if (!deleteModal.taskId) return;
    try {
      await axios.delete(`http://localhost:5000/tasks/${deleteModal.taskId}`);
      toast.success("Task deleted!");
      fetchTasks();
    } catch (error) {
      toast.error("Failed to delete task");
    } finally {
      setDeleteModal({ isOpen: false, taskId: null });
    }
  };

  const handleTaskMove = async (taskId, newStatus) => {
    // Optimistic UI update
    setTasks(prevTasks => prevTasks.map(t => 
      t._id === taskId ? { ...t, status: newStatus } : t
    ));
    
    try {
      const taskToUpdate = tasks.find(t => t._id === taskId);
      if (!taskToUpdate) return;
      await axios.put(`http://localhost:5000/tasks/${taskId}`, {
        ...taskToUpdate,
        status: newStatus
      });
      toast.success(`Task moved to ${newStatus}`);
    } catch (error) {
      toast.error("Failed to update task status");
      fetchTasks(); // revert on failure
    }
  };

  const openAddForm = () => {
    setFormData({
      taskName: "", client: "", assignee: "", 
      priority: "Medium", status: "Pending", dueDate: "", description: ""
    });
    setEditId(null);
    setViewMode("add");
  };

  const openEditForm = (task, mode = "edit") => {
    setFormData({
      taskName: task.taskName,
      client: task.client,
      assignee: task.assignee,
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate ? task.dueDate.split("T")[0] : "",
      description: task.description || ""
    });
    setEditId(task._id);
    setViewMode(mode);
  };

  // Badge rendering helpers
  const renderPriorityBadge = (priority) => {
    const colors = {
      High: "text-red-600 bg-red-50 border-red-200",
      Medium: "text-amber-600 bg-amber-50 border-amber-200",
      Low: "text-emerald-600 bg-emerald-50 border-emerald-200"
    };
    const style = colors[priority] || "text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-[#2a2c38] border-gray-200 dark:border-[#2e303a]";
    return <span className={`px-3 py-1 rounded-full text-xs font-bold border ${style}`}>{priority}</span>;
  };

  const renderStatusBadge = (status) => {
    const colors = {
      Pending: "text-amber-600 bg-amber-50",
      "In Progress": "text-blue-600 bg-blue-50",
      Completed: "text-emerald-600 bg-emerald-50"
    };
    const style = colors[status] || "text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-[#2a2c38]";
    return <span className={`px-3 py-1 rounded-lg text-xs font-bold ${style}`}>{status}</span>;
  };

  const getClientName = (clientId) => {
    const client = clients.find(c => c._id === clientId);
    return client ? client.name : clientId;
  };

  const getUserName = (userId) => {
    const user = users.find(u => u._id === userId);
    return user ? (user.fullName || user.email) : userId;
  };

  const handleExport = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/tasks?limit=1000&search=${search}`);
      const exportData = res.data.tasks.map(t => ({
        "Task Name": t.taskName,
        "Client": getClientName(t.client),
        "Assignee": getUserName(t.assignee),
        "Priority": t.priority,
        "Status": t.status,
        "Due Date": t.dueDate ? new Date(t.dueDate).toLocaleDateString() : "",
        "Description": t.description || ""
      }));
      exportToCSV(exportData, "Tasks_Export");
      toast.success("Exported successfully!");
    } catch (error) {
      toast.error("Failed to export data");
    }
  };

  if (viewMode !== "list") {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="pb-10"
      >
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2">
          {viewMode === "add" ? "Add New Task" : viewMode === "edit" ? "Edit Task" : "View Task"}
        </h1>
        <p className="text-gray-500 mb-8 text-sm font-medium">Tasks &gt; {viewMode === "add" ? "Add New" : viewMode === "edit" ? "Edit" : "View"}</p>
        
        <div className="bg-white dark:bg-[#1f2028] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2e303a] p-8 w-full">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Task Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Task Name <span className="text-red-500">*</span></label>
              <input
                name="taskName"
                value={formData.taskName}
                onChange={handleInputChange}
                readOnly={viewMode === "view"}
                placeholder="Enter task name"
                className={`w-full border border-gray-200 dark:border-[#2e303a] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all text-sm ${viewMode === "view" ? "bg-gray-50 dark:bg-[#2a2c38]" : ""}`}
              />
            </div>
            
            {/* Client */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Client <span className="text-red-500">*</span></label>
              <select
                name="client"
                value={formData.client}
                onChange={handleInputChange}
                disabled={viewMode === "view"}
                className={`w-full border border-gray-200 dark:border-[#2e303a] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all text-sm ${viewMode === "view" ? "bg-gray-50 dark:bg-[#2a2c38] text-gray-500" : ""}`}
              >
                <option value="">Select client</option>
                {clients.map(c => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Assignee */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Assignee <span className="text-red-500">*</span></label>
              <select
                name="assignee"
                value={formData.assignee}
                onChange={handleInputChange}
                disabled={viewMode === "view"}
                className={`w-full border border-gray-200 dark:border-[#2e303a] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all text-sm ${viewMode === "view" ? "bg-gray-50 dark:bg-[#2a2c38] text-gray-500" : ""}`}
              >
                <option value="">Select assignee</option>
                {users.map(u => (
                  <option key={u._id} value={u._id}>{u.fullName || u.email}</option>
                ))}
              </select>
            </div>

            {/* Priority */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Priority</label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleInputChange}
                disabled={viewMode === "view"}
                className={`w-full border border-gray-200 dark:border-[#2e303a] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all text-sm ${viewMode === "view" ? "bg-gray-50 dark:bg-[#2a2c38] text-gray-500" : ""}`}
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                disabled={viewMode === "view"}
                className={`w-full border border-gray-200 dark:border-[#2e303a] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all text-sm ${viewMode === "view" ? "bg-gray-50 dark:bg-[#2a2c38] text-gray-500" : ""}`}
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            {/* Due Date */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Due Date <span className="text-red-500">*</span></label>
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleInputChange}
                readOnly={viewMode === "view"}
                className={`w-full border border-gray-200 dark:border-[#2e303a] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all text-sm ${viewMode === "view" ? "bg-gray-50 dark:bg-[#2a2c38]" : ""}`}
              />
            </div>
            
            {/* Description */}
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                readOnly={viewMode === "view"}
                rows="4"
                placeholder="Enter task description"
                className={`w-full border border-gray-200 dark:border-[#2e303a] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all text-sm resize-none ${viewMode === "view" ? "bg-gray-50 dark:bg-[#2a2c38]" : ""}`}
              ></textarea>
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex justify-end gap-4 mt-8 pt-6 border-t border-gray-100 dark:border-[#2e303a]">
            <button
              onClick={() => setViewMode("list")}
              className="px-6 py-2.5 rounded-lg text-sm font-bold text-gray-600 dark:text-gray-300 bg-white dark:bg-[#1f2028] border border-gray-200 dark:border-[#2e303a] hover:bg-gray-50 dark:hover:bg-[#2a2c38] dark:bg-[#2a2c38] transition-all"
            >
              {viewMode === "view" ? "Back" : "Cancel"}
            </button>
            {viewMode !== "view" && (
              <button
                onClick={saveTask}
                className="px-6 py-2.5 rounded-lg text-sm font-bold text-white bg-[#7b35f6] hover:bg-purple-700 shadow-lg shadow-purple-500/30 transition-all"
              >
                Save Task
              </button>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="pb-10 h-full flex flex-col"
    >
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Tasks</h1>
        <div className="flex items-center gap-4">
          <div className="relative">
            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={handleSearch}
              className="pl-11 pr-4 py-2.5 bg-white dark:bg-[#1f2028] border border-gray-200 dark:border-[#2e303a] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 w-[280px] shadow-sm transition-all"
            />
          </div>
          <button className="flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-[#1f2028] border border-gray-200 dark:border-[#2e303a] rounded-xl text-gray-600 dark:text-gray-300 font-bold hover:bg-gray-50 dark:hover:bg-[#2a2c38] dark:bg-[#2a2c38] transition-all text-sm shadow-sm">
            <FaFilter /> Filter
          </button>
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-[#1f2028] border border-gray-200 dark:border-[#2e303a] rounded-xl text-gray-600 dark:text-gray-300 font-bold hover:bg-gray-50 dark:hover:bg-[#2a2c38] transition-all text-sm shadow-sm"
          >
            <FaFileExport /> Export
          </button>
          <button 
            onClick={openAddForm}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#7b35f6] text-white rounded-xl font-bold hover:bg-purple-700 shadow-lg shadow-purple-500/30 transition-all text-sm"
          >
            <FaPlus /> Add Task
          </button>
          
          {/* View Toggle */}
          <div className="flex bg-gray-100 dark:bg-[#1f2028] p-1 rounded-xl border border-gray-200 dark:border-[#2e303a]">
            <button
              onClick={() => { setViewFormat("list"); setCurrentPage(1); }}
              className={`p-2 rounded-lg transition-colors ${viewFormat === "list" ? "bg-white dark:bg-[#2a2c38] shadow text-purple-600" : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"}`}
              title="List View"
            >
              <FaList />
            </button>
            <button
              onClick={() => { setViewFormat("board"); setCurrentPage(1); }}
              className={`p-2 rounded-lg transition-colors ${viewFormat === "board" ? "bg-white dark:bg-[#2a2c38] shadow text-purple-600" : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"}`}
              title="Kanban Board View"
            >
              <FaColumns />
            </button>
          </div>
        </div>
      </div>

      {viewFormat === "board" ? (
        <div className="flex-1 min-h-0">
          <KanbanBoard 
            tasks={tasks}
            onTaskMove={handleTaskMove}
            getClientName={getClientName}
            getUserName={getUserName}
            renderPriorityBadge={renderPriorityBadge}
            openEditForm={openEditForm}
            setDeleteModal={setDeleteModal}
          />
        </div>
      ) : (
        <div className="bg-white dark:bg-[#1f2028] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2e303a] flex-1 flex flex-col overflow-hidden">
          <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/80 dark:bg-[#2a2c38]/80 border-b border-gray-100 dark:border-[#2e303a] text-gray-500 text-sm">
                <th className="px-6 py-5 font-semibold">Task Name</th>
                <th className="px-6 py-5 font-semibold">Client</th>
                <th className="px-6 py-5 font-semibold">Assignee</th>
                <th className="px-6 py-5 font-semibold">Priority</th>
                <th className="px-6 py-5 font-semibold">Status</th>
                <th className="px-6 py-5 font-semibold">Due Date</th>
                <th className="px-6 py-5 font-semibold text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.length > 0 ? (
                tasks.map((task) => (
                  <tr key={task._id} className="border-b border-gray-50 hover:bg-purple-50/30 transition-colors group">
                    <td className="px-6 py-4 font-semibold text-gray-800 dark:text-gray-100 text-sm">
                      {task.taskName}
                    </td>
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-300 text-sm font-medium">
                      {getClientName(task.client)}
                    </td>
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-300 text-sm font-medium">
                      {getUserName(task.assignee)}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {renderPriorityBadge(task.priority)}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {renderStatusBadge(task.status)}
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-sm font-medium">
                      {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEditForm(task, "view")} className="text-gray-400 hover:text-purple-600 transition-colors" title="View">
                          <FaEye />
                        </button>
                        <button onClick={() => openEditForm(task, "edit")} className="text-gray-400 hover:text-blue-600 transition-colors" title="Edit">
                          <FaEdit />
                        </button>
                        <button onClick={() => setDeleteModal({ isOpen: true, taskId: task._id })} className="text-gray-400 hover:text-red-500 transition-colors" title="Delete">
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-gray-400 font-medium">
                    No tasks found. Click "Add Task" to create one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-auto px-6 py-4 border-t border-gray-100 dark:border-[#2e303a] flex items-center justify-between bg-gray-50 dark:bg-[#2a2c38]/50">
          <p className="text-sm text-gray-500 font-medium">
            Showing {(currentPage - 1) * 7 + 1} to {Math.min(currentPage * 7, totalTasks)} of {totalTasks} entries
          </p>
          <div className="flex items-center gap-1">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:text-gray-300 hover:bg-white dark:bg-[#1f2028] disabled:opacity-50 transition-all border border-transparent hover:border-gray-200 dark:border-[#2e303a]"
            >
              <FaAngleLeft />
            </button>
            
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={`w-8 h-8 rounded-lg text-sm font-bold transition-all ${
                  currentPage === i + 1
                    ? "bg-purple-100 text-purple-700 border border-purple-200"
                    : "text-gray-600 dark:text-gray-300 hover:bg-white dark:bg-[#1f2028] border border-transparent hover:border-gray-200 dark:border-[#2e303a]"
                }`}
              >
                {i + 1}
              </button>
            ))}

            <button 
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:text-gray-300 hover:bg-white dark:bg-[#1f2028] disabled:opacity-50 transition-all border border-transparent hover:border-gray-200 dark:border-[#2e303a]"
            >
              <FaAngleRight />
            </button>
          </div>
        </div>
      </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-white dark:bg-[#1f2028] rounded-2xl p-8 max-w-md w-full shadow-2xl mx-4 transform scale-100 transition-transform">
            <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">Delete Task</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-8">
              Are you sure you want to delete this task? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-4">
              <button
                onClick={() => setDeleteModal({ isOpen: false, taskId: null })}
                className="px-6 py-2.5 rounded-lg text-sm font-bold text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-[#2a2c38] hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-6 py-2.5 rounded-lg text-sm font-bold text-white bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/30 transition-all"
              >
                Delete Task
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default Tasks;
