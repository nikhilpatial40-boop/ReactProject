import { useEffect, useState } from "react";
import axios from "axios";
import {
  FaEdit,
  FaTrash,
  FaEye,
  FaSearch,
  FaFilter,
  FaAngleLeft,
  FaAngleRight,
  FaFileExport
} from "react-icons/fa";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { exportToCSV } from "../utils/export";

function Clients() {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalClients, setTotalClients] = useState(0);
  const itemsPerPage = 5;
  const [viewMode, setViewMode] = useState('table');
  const [editId, setEditId] = useState(null);

  // Form states
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    industry: "",
    status: "Active",
    address: "",
    notes: ""
  });

  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    fetchClients();
  }, [currentPage, search]);

  const fetchClients = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/clients?page=${currentPage}&limit=${itemsPerPage}&search=${search}`);
      setClients(res.data.clients);
      setTotalPages(res.data.totalPages);
      setTotalClients(res.data.totalClients);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: null });
    }
  };

  const validateForm = () => {
    let tempErrors = {};
    if (!formData.name?.trim()) tempErrors.name = "Name is required";
    if (!formData.email?.trim()) {
      tempErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      tempErrors.email = "Email is invalid";
    }
    if (!formData.phone?.trim()) tempErrors.phone = "Phone number is required";
    
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const addClient = async () => {
    if (!validateForm()) return;
    try {
      await axios.post("http://localhost:5000/clients", formData);
      await fetchClients();

      setFormData({
        name: "", email: "", phone: "", company: "", 
        industry: "", status: "Active", address: "", notes: ""
      });
      setViewMode('table');
      toast.success("Client created successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to create client");
    }
  };

  const editClient = async () => {
    if (!validateForm()) return;
    try {
      await axios.put(`http://localhost:5000/clients/${editId}`, formData);
      await fetchClients();

      setFormData({
        name: "", email: "", phone: "", company: "", 
        industry: "", status: "Active", address: "", notes: ""
      });
      setViewMode('table');
      setEditId(null);
      toast.success("Client updated successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to update client");
    }
  };

  const handleEditClick = (client) => {
    setErrors({});
    setFormData({
      name: client.name || "",
      email: client.email || "",
      phone: client.phone || "",
      company: client.company || "",
      industry: client.industry || "",
      status: client.status || "Active",
      address: client.address || "",
      notes: client.notes || ""
    });
    setEditId(client._id);
    setViewMode('edit');
  };

  const handleViewClick = (client) => {
    setErrors({});
    setFormData({
      name: client.name || "",
      email: client.email || "",
      phone: client.phone || "",
      company: client.company || "",
      industry: client.industry || "",
      status: client.status || "Active",
      address: client.address || "",
      notes: client.notes || ""
    });
    setViewMode('view');
  };

  const handleAddClick = () => {
    setErrors({});
    setFormData({
      name: "", email: "", phone: "", company: "", 
      industry: "", status: "Active", address: "", notes: ""
    });
    setViewMode('add');
  };

  const deleteClient = async () => {
    try {
      await axios.delete(`http://localhost:5000/clients/${deleteId}`);
      await fetchClients();
      setDeleteId(null);
      toast.success("Client deleted successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete client");
    }
  };

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleExport = async () => {
    try {
      // Fetch all data for export, not just the current page
      const res = await axios.get(`http://localhost:5000/clients?limit=1000&search=${search}`);
      const exportData = res.data.clients.map(c => ({
        Name: c.name,
        Email: c.email,
        Phone: c.phone,
        Company: c.company,
        Industry: c.industry,
        Status: c.status,
        Address: c.address,
        Notes: c.notes,
        "Created At": c.createdAt ? new Date(c.createdAt).toLocaleDateString() : ""
      }));
      exportToCSV(exportData, "Clients_Export");
      toast.success("Exported successfully!");
    } catch (error) {
      toast.error("Failed to export data");
    }
  };

  if (viewMode === 'add' || viewMode === 'edit' || viewMode === 'view') {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="pb-10"
      >
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
            {viewMode === 'view' ? 'View Client Details' : viewMode === 'edit' ? 'Edit Client' : 'Add New Client'}
          </h1>
          <div className="text-sm text-gray-500 mt-1">
            <span className="cursor-pointer hover:text-purple-600" onClick={() => setViewMode('table')}>Clients</span>
            <span className="mx-2">&gt;</span>
            <span className="text-gray-800 dark:text-gray-100 font-medium">
              {viewMode === 'view' ? 'View Details' : viewMode === 'edit' ? 'Edit Client' : 'Add New'}
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1f2028] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2e303a] p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Client Name</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                readOnly={viewMode === 'view'}
                placeholder="Enter client name"
                className={`w-full border ${errors.name ? 'border-red-500' : 'border-gray-200 dark:border-[#2e303a]'} rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all text-sm ${viewMode === 'view' ? 'bg-gray-50 dark:bg-[#2a2c38] text-gray-500' : ''}`}
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
              <input
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                readOnly={viewMode === 'view'}
                placeholder="Enter email address"
                className={`w-full border ${errors.email ? 'border-red-500' : 'border-gray-200 dark:border-[#2e303a]'} rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all text-sm ${viewMode === 'view' ? 'bg-gray-50 dark:bg-[#2a2c38] text-gray-500' : ''}`}
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
              <input
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                readOnly={viewMode === 'view'}
                placeholder="Enter phone number"
                className={`w-full border ${errors.phone ? 'border-red-500' : 'border-gray-200 dark:border-[#2e303a]'} rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all text-sm ${viewMode === 'view' ? 'bg-gray-50 dark:bg-[#2a2c38] text-gray-500' : ''}`}
              />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Company</label>
              <input
                name="company"
                value={formData.company}
                onChange={handleInputChange}
                readOnly={viewMode === 'view'}
                placeholder="Enter company name"
                className={`w-full border border-gray-200 dark:border-[#2e303a] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all text-sm ${viewMode === 'view' ? 'bg-gray-50 dark:bg-[#2a2c38] text-gray-500' : ''}`}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Industry</label>
              <select
                name="industry"
                value={formData.industry}
                onChange={handleInputChange}
                disabled={viewMode === 'view'}
                className={`w-full border border-gray-200 dark:border-[#2e303a] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all text-sm text-gray-600 dark:text-gray-300 ${viewMode === 'view' ? 'bg-gray-50 dark:bg-[#2a2c38] cursor-not-allowed text-gray-500' : 'bg-white dark:bg-[#1f2028]'}`}
              >
                <option value="">Select industry</option>
                <option value="Technology">Technology</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Finance">Finance</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                disabled={viewMode === 'view'}
                className={`w-full border border-gray-200 dark:border-[#2e303a] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all text-sm text-gray-600 dark:text-gray-300 ${viewMode === 'view' ? 'bg-gray-50 dark:bg-[#2a2c38] cursor-not-allowed text-gray-500' : 'bg-white dark:bg-[#1f2028]'}`}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Address</label>
              <input
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                readOnly={viewMode === 'view'}
                placeholder="Enter address"
                className={`w-full border border-gray-200 dark:border-[#2e303a] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all text-sm ${viewMode === 'view' ? 'bg-gray-50 dark:bg-[#2a2c38] text-gray-500' : ''}`}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Notes</label>
              <input
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                readOnly={viewMode === 'view'}
                placeholder="Enter notes"
                className={`w-full border border-gray-200 dark:border-[#2e303a] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all text-sm ${viewMode === 'view' ? 'bg-gray-50 dark:bg-[#2a2c38] text-gray-500' : ''}`}
              />
            </div>
          </div>

          <div className="flex justify-end gap-4 mt-10">
            <button
              onClick={() => setViewMode('table')}
              className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-[#2a2c38] dark:bg-[#2a2c38] transition-colors"
            >
              {viewMode === 'view' ? 'Back' : 'Cancel'}
            </button>
            {viewMode !== 'view' && (
              <button
                onClick={viewMode === 'edit' ? editClient : addClient}
                className="px-6 py-2.5 bg-[#7b35f6] text-white rounded-lg font-medium hover:bg-purple-700 shadow-md shadow-purple-500/20 transition-all"
              >
                {viewMode === 'edit' ? 'Update Client' : 'Save Client'}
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
      className="pb-10"
    >
      {/* Header Area */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Clients</h1>

        <div className="flex items-center gap-4">
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search clients..."
              value={search}
              onChange={handleSearchChange}
              className="pl-10 pr-4 py-2 border border-gray-200 dark:border-[#2e303a] rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all text-sm bg-white dark:bg-[#1f2028]"
            />
          </div>
          
          <button className="flex items-center gap-2 border border-purple-200 text-purple-600 px-4 py-2 rounded-lg font-medium hover:bg-purple-50 transition-colors bg-white dark:bg-[#1f2028]">
            <FaFilter className="text-sm" />
            Filter
          </button>

          <button 
            onClick={handleExport}
            className="flex items-center gap-2 border border-gray-200 dark:border-[#2e303a] text-gray-600 dark:text-gray-300 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-[#2a2c38] transition-colors bg-white dark:bg-[#1f2028]"
          >
            <FaFileExport className="text-sm" />
            Export
          </button>

          <button
            onClick={handleAddClick}
            className="bg-[#7b35f6] text-white px-5 py-2 rounded-lg font-medium hover:bg-purple-700 shadow-md shadow-purple-500/20 transition-all flex items-center gap-2"
          >
            <span>+</span> Add Client
          </button>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white dark:bg-[#1f2028] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2e303a] overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-gray-500 uppercase bg-gray-50 dark:bg-[#2a2c38]/50 border-b border-gray-100 dark:border-[#2e303a]">
            <tr>
              <th className="px-6 py-4 font-semibold">Client Name</th>
              <th className="px-6 py-4 font-semibold">Email</th>
              <th className="px-6 py-4 font-semibold">Phone</th>
              <th className="px-6 py-4 font-semibold">Status</th>
              <th className="px-6 py-4 font-semibold">Created On</th>
              <th className="px-6 py-4 font-semibold text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {clients.length > 0 ? (
              clients.map((client, idx) => {
                const statusStr = client.status || "Active";
                const phone = client.phone || "N/A";
                const createdOn = client.createdAt 
                  ? new Date(client.createdAt).toLocaleDateString("en-US", { year: 'numeric', month: 'short', day: 'numeric' })
                  : "N/A";

                return (
                  <tr key={client._id || idx} className="border-b border-gray-50 hover:bg-gray-50 dark:hover:bg-[#2a2c38] dark:bg-[#2a2c38]/50 transition-colors group">
                    <td className="px-6 py-4 text-gray-800 dark:text-gray-100 font-medium">
                      {client.name || 'Unnamed Client'}
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {client.email || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {phone}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium inline-block
                        ${statusStr === 'Active' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-red-100 text-red-600'}`
                      }>
                        {statusStr}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {createdOn}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-3 text-gray-400">
                        <button 
                          onClick={() => handleViewClick(client)}
                          className="hover:text-purple-600 transition-colors"
                        ><FaEye /></button>
                        <button 
                          onClick={() => handleEditClick(client)}
                          className="hover:text-purple-600 transition-colors"
                        ><FaEdit /></button>
                        <button 
                          onClick={() => setDeleteId(client._id)}
                          className="hover:text-red-500 transition-colors"
                        ><FaTrash /></button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="6" className="text-center py-16 text-gray-500">
                  No clients found. Add your first client to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Pagination Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 dark:border-[#2e303a]">
          <div className="text-sm text-gray-500">
            Showing {totalClients === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, totalClients)} of {totalClients} entries
          </div>
          <div className="flex items-center gap-1">
            <button 
              onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="w-8 h-8 flex items-center justify-center rounded border border-gray-200 dark:border-[#2e303a] text-gray-500 hover:bg-gray-50 dark:hover:bg-[#2a2c38] dark:bg-[#2a2c38] disabled:opacity-50 disabled:cursor-not-allowed"
            ><FaAngleLeft /></button>
            
            {[...Array(totalPages)].map((_, index) => {
              const pageNumber = index + 1;
              return (
                <button
                  key={pageNumber}
                  onClick={() => handlePageChange(pageNumber)}
                  className={`w-8 h-8 flex items-center justify-center rounded border font-medium ${
                    currentPage === pageNumber
                      ? "border-purple-500 bg-purple-50 text-purple-600"
                      : "border-gray-200 dark:border-[#2e303a] text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#2a2c38] dark:bg-[#2a2c38]"
                  }`}
                >
                  {pageNumber}
                </button>
              );
            })}

            <button 
              onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages || totalPages === 0}
              className="w-8 h-8 flex items-center justify-center rounded border border-gray-200 dark:border-[#2e303a] text-gray-500 hover:bg-gray-50 dark:hover:bg-[#2a2c38] dark:bg-[#2a2c38] disabled:opacity-50 disabled:cursor-not-allowed"
            ><FaAngleRight /></button>
          </div>
        </div>
      </div>

      {/* Delete Modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center z-50">
          <div className="bg-white dark:bg-[#1f2028] w-[400px] rounded-2xl shadow-xl p-6">
            <div className="flex justify-center mb-4">
              <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center">
                <FaTrash size={20} className="text-red-600" />
              </div>
            </div>
            <h2 className="text-xl font-bold text-center text-gray-800 dark:text-gray-100 mb-2">Delete Client</h2>
            <p className="text-center text-gray-500 text-sm mb-6">
              Are you sure you want to delete this client? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-[#2a2c38] dark:bg-[#2a2c38] font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={deleteClient}
                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 shadow-md shadow-red-500/20 font-medium transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default Clients;