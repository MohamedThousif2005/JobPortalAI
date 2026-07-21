import React, { useState } from 'react';
import {
  Award, Calendar, Link,
  Plus, Trash2, Edit, Save, X
} from 'lucide-react';
import toast from 'react-hot-toast';

const CertificationForm = ({ certifications, onUpdate, onAdd, onDelete, readOnly }) => {
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    issuingOrganization: '',
    issueDate: '',
    expiryDate: '',
    credentialId: '',
    credentialUrl: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.issuingOrganization) {
      toast.error('Please fill in required fields');
      return;
    }
    onAdd(formData);
    setFormData({
      name: '',
      issuingOrganization: '',
      issueDate: '',
      expiryDate: '',
      credentialId: '',
      credentialUrl: ''
    });
    toast.success('Certification added successfully');
  };

  const handleEdit = (id) => {
    const cert = certifications.find(c => c.id === id);
    setFormData(cert);
    setEditing(id);
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    onUpdate(editing, formData);
    setEditing(null);
    toast.success('Certification updated successfully');
  };

  return (
    <div className="space-y-4">
      {certifications && certifications.length > 0 && (
        <div className="space-y-3">
          {certifications.map((cert) => (
            <div key={cert.id} className="bg-secondary-50 dark:bg-secondary-700/50 rounded-lg p-4">
              {editing === cert.id ? (
                <form onSubmit={handleUpdate} className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Certification Name *"
                      className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
                      required
                    />
                    <input
                      name="issuingOrganization"
                      value={formData.issuingOrganization}
                      onChange={handleChange}
                      placeholder="Issuing Organization *"
                      className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
                      required
                    />
                    <input
                      type="date"
                      name="issueDate"
                      value={formData.issueDate}
                      onChange={handleChange}
                      className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
                    />
                    <input
                      type="date"
                      name="expiryDate"
                      value={formData.expiryDate}
                      onChange={handleChange}
                      className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
                    />
                    <input
                      name="credentialId"
                      value={formData.credentialId}
                      onChange={handleChange}
                      placeholder="Credential ID"
                      className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
                    />
                    <input
                      type="url"
                      name="credentialUrl"
                      value={formData.credentialUrl}
                      onChange={handleChange}
                      placeholder="Credential URL"
                      className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
                    />
                  </div>
                  <div className="flex space-x-2">
                    <button type="submit" className="px-3 py-1 bg-primary-600 text-white rounded hover:bg-primary-700 transition-colors flex items-center space-x-1">
                      <Save className="w-4 h-4" />
                      <span>Update</span>
                    </button>
                    <button type="button" onClick={() => setEditing(null)} className="px-3 py-1 border border-secondary-300 dark:border-secondary-600 rounded hover:bg-secondary-50 dark:hover:bg-secondary-600 transition-colors flex items-center space-x-1">
                      <X className="w-4 h-4" />
                      <span>Cancel</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-secondary-900 dark:text-white">{cert.name}</h4>
                    <p className="text-sm text-secondary-600 dark:text-secondary-400">{cert.issuingOrganization}</p>
                    <div className="flex items-center space-x-4 mt-1 text-sm text-secondary-500 dark:text-secondary-400">
                      {cert.issueDate && <span>Issued: {new Date(cert.issueDate).toLocaleDateString()}</span>}
                      {cert.expiryDate && <span>Expires: {new Date(cert.expiryDate).toLocaleDateString()}</span>}
                      {cert.credentialId && <span>ID: {cert.credentialId}</span>}
                    </div>
                    {cert.credentialUrl && (
                      <a href={cert.credentialUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400 flex items-center mt-1">
                        <Link className="w-4 h-4 mr-1" />
                        Verify Credential
                      </a>
                    )}
                  </div>
                  {!readOnly && (
                    <div className="flex space-x-2">
                      <button onClick={() => handleEdit(cert.id)} className="p-1 hover:bg-secondary-200 dark:hover:bg-secondary-600 rounded transition-colors">
                        <Edit className="w-4 h-4 text-secondary-400" />
                      </button>
                      <button onClick={() => onDelete(cert.id)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors">
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {!readOnly && editing === null && (
        <form onSubmit={handleSubmit} className="bg-secondary-50 dark:bg-secondary-700/50 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-secondary-700 dark:text-secondary-300 mb-3 flex items-center">
            <Award className="w-4 h-4 mr-1" />
            Add Certification
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Certification Name *"
              className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
              required
            />
            <input
              name="issuingOrganization"
              value={formData.issuingOrganization}
              onChange={handleChange}
              placeholder="Issuing Organization *"
              className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
              required
            />
            <input
              type="date"
              name="issueDate"
              value={formData.issueDate}
              onChange={handleChange}
              className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
            />
            <input
              type="date"
              name="expiryDate"
              value={formData.expiryDate}
              onChange={handleChange}
              className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
            />
            <input
              name="credentialId"
              value={formData.credentialId}
              onChange={handleChange}
              placeholder="Credential ID"
              className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
            />
            <input
              type="url"
              name="credentialUrl"
              value={formData.credentialUrl}
              onChange={handleChange}
              placeholder="Credential URL"
              className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
            />
          </div>
          <button type="submit" className="mt-3 px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700 transition-colors flex items-center space-x-1">
            <Plus className="w-4 h-4" />
            <span>Add Certification</span>
          </button>
        </form>
      )}
    </div>
  );
};

export default CertificationForm;