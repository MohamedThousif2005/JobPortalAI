import React, { useState } from 'react';
import {
  Briefcase, Calendar, MapPin,
  Plus, Trash2, Edit, Save, X
} from 'lucide-react';
import toast from 'react-hot-toast';

const ExperienceForm = ({ experiences, onUpdate, onAdd, onDelete, readOnly }) => {
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    companyName: '',
    jobTitle: '',
    location: '',
    startDate: '',
    endDate: '',
    isCurrent: false,
    description: '',
    achievements: ''
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.companyName || !formData.jobTitle) {
      toast.error('Please fill in required fields');
      return;
    }
    onAdd(formData);
    setFormData({
      companyName: '',
      jobTitle: '',
      location: '',
      startDate: '',
      endDate: '',
      isCurrent: false,
      description: '',
      achievements: ''
    });
    toast.success('Experience added successfully');
  };

  const handleEdit = (id) => {
    const exp = experiences.find(e => e.id === id);
    setFormData(exp);
    setEditing(id);
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    onUpdate(editing, formData);
    setEditing(null);
    toast.success('Experience updated successfully');
  };

  return (
    <div className="space-y-4">
      {experiences && experiences.length > 0 && (
        <div className="space-y-3">
          {experiences.map((exp) => (
            <div key={exp.id} className="bg-secondary-50 dark:bg-secondary-700/50 rounded-lg p-4">
              {editing === exp.id ? (
                <form onSubmit={handleUpdate} className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleChange}
                      placeholder="Company *"
                      className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
                      required
                    />
                    <input
                      name="jobTitle"
                      value={formData.jobTitle}
                      onChange={handleChange}
                      placeholder="Job Title *"
                      className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
                      required
                    />
                    <input
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="Location"
                      className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
                    />
                    <div className="flex space-x-2">
                      <input
                        type="date"
                        name="startDate"
                        value={formData.startDate}
                        onChange={handleChange}
                        className="w-1/2 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
                      />
                      <input
                        type="date"
                        name="endDate"
                        value={formData.endDate}
                        onChange={handleChange}
                        disabled={formData.isCurrent}
                        className="w-1/2 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white disabled:opacity-50"
                      />
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center space-x-2 text-sm text-secondary-700 dark:text-secondary-300">
                      <input
                        type="checkbox"
                        name="isCurrent"
                        checked={formData.isCurrent}
                        onChange={handleChange}
                        className="w-4 h-4 text-primary-600 border-secondary-300 rounded focus:ring-primary-500"
                      />
                      <span>Currently working here</span>
                    </label>
                  </div>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Description"
                    rows={2}
                    className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white resize-none"
                  />
                  <textarea
                    name="achievements"
                    value={formData.achievements}
                    onChange={handleChange}
                    placeholder="Achievements (one per line)"
                    rows={2}
                    className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white resize-none"
                  />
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
                    <h4 className="font-semibold text-secondary-900 dark:text-white">{exp.jobTitle}</h4>
                    <p className="text-sm text-secondary-600 dark:text-secondary-400">{exp.companyName} • {exp.location}</p>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400">
                      {exp.startDate && new Date(exp.startDate).toLocaleDateString()} - 
                      {exp.isCurrent ? 'Present' : exp.endDate && new Date(exp.endDate).toLocaleDateString()}
                    </p>
                    {exp.description && <p className="text-sm text-secondary-600 dark:text-secondary-400 mt-1">{exp.description}</p>}
                    {exp.achievements && (
                      <div className="mt-1">
                        <p className="text-sm text-secondary-500 dark:text-secondary-400">Achievements:</p>
                        <ul className="list-disc list-inside text-sm text-secondary-600 dark:text-secondary-400">
                          {exp.achievements.split('\n').map((item, i) => (
                            item && <li key={i}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                  {!readOnly && (
                    <div className="flex space-x-2">
                      <button onClick={() => handleEdit(exp.id)} className="p-1 hover:bg-secondary-200 dark:hover:bg-secondary-600 rounded transition-colors">
                        <Edit className="w-4 h-4 text-secondary-400" />
                      </button>
                      <button onClick={() => onDelete(exp.id)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors">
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
            <Plus className="w-4 h-4 mr-1" />
            Add Experience
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              name="companyName"
              value={formData.companyName}
              onChange={handleChange}
              placeholder="Company *"
              className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
              required
            />
            <input
              name="jobTitle"
              value={formData.jobTitle}
              onChange={handleChange}
              placeholder="Job Title *"
              className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
              required
            />
            <input
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="Location"
              className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
            />
            <div className="flex space-x-2">
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                className="w-1/2 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
              />
              <input
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                disabled={formData.isCurrent}
                className="w-1/2 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white disabled:opacity-50"
              />
            </div>
          </div>
          <div className="flex items-center space-x-4 mt-3">
            <label className="flex items-center space-x-2 text-sm text-secondary-700 dark:text-secondary-300">
              <input
                type="checkbox"
                name="isCurrent"
                checked={formData.isCurrent}
                onChange={handleChange}
                className="w-4 h-4 text-primary-600 border-secondary-300 rounded focus:ring-primary-500"
              />
              <span>Currently working here</span>
            </label>
          </div>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Description"
            rows={2}
            className="w-full mt-3 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white resize-none"
          />
          <textarea
            name="achievements"
            value={formData.achievements}
            onChange={handleChange}
            placeholder="Achievements (one per line)"
            rows={2}
            className="w-full mt-3 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white resize-none"
          />
          <button type="submit" className="mt-3 px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700 transition-colors flex items-center space-x-1">
            <Plus className="w-4 h-4" />
            <span>Add Experience</span>
          </button>
        </form>
      )}
    </div>
  );
};

export default ExperienceForm;