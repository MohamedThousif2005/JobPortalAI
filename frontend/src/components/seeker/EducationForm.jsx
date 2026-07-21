import React, { useState } from 'react';
import {
  GraduationCap, Calendar, BookOpen, MapPin,
  Plus, Trash2, Edit, Save, X, CheckCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const EducationForm = ({ educations, onUpdate, onAdd, onDelete, readOnly }) => {
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    institution: '',
    degree: '',
    fieldOfStudy: '',
    startDate: '',
    endDate: '',
    isCurrent: false,
    gpa: '',
    description: ''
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
    if (!formData.institution || !formData.degree) {
      toast.error('Please fill in required fields');
      return;
    }
    onAdd(formData);
    setFormData({
      institution: '',
      degree: '',
      fieldOfStudy: '',
      startDate: '',
      endDate: '',
      isCurrent: false,
      gpa: '',
      description: ''
    });
    toast.success('Education added successfully');
  };

  const handleEdit = (id) => {
    const edu = educations.find(e => e.id === id);
    setFormData(edu);
    setEditing(id);
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    onUpdate(editing, formData);
    setEditing(null);
    toast.success('Education updated successfully');
  };

  return (
    <div className="space-y-4">
      {educations && educations.length > 0 && (
        <div className="space-y-3">
          {educations.map((edu) => (
            <div key={edu.id} className="bg-secondary-50 dark:bg-secondary-700/50 rounded-lg p-4">
              {editing === edu.id ? (
                <form onSubmit={handleUpdate} className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      name="institution"
                      value={formData.institution}
                      onChange={handleChange}
                      placeholder="Institution *"
                      className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
                      required
                    />
                    <input
                      name="degree"
                      value={formData.degree}
                      onChange={handleChange}
                      placeholder="Degree *"
                      className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
                      required
                    />
                    <input
                      name="fieldOfStudy"
                      value={formData.fieldOfStudy}
                      onChange={handleChange}
                      placeholder="Field of Study"
                      className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
                    />
                    <input
                      name="gpa"
                      value={formData.gpa}
                      onChange={handleChange}
                      placeholder="GPA"
                      className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
                    />
                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleChange}
                      className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
                    />
                    <input
                      type="date"
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleChange}
                      disabled={formData.isCurrent}
                      className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white disabled:opacity-50"
                    />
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
                      <span>Currently studying</span>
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
                    <h4 className="font-semibold text-secondary-900 dark:text-white">{edu.institution}</h4>
                    <p className="text-sm text-secondary-600 dark:text-secondary-400">{edu.degree} - {edu.fieldOfStudy}</p>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400">
                      {edu.startDate && new Date(edu.startDate).getFullYear()} - 
                      {edu.isCurrent ? 'Present' : edu.endDate && new Date(edu.endDate).getFullYear()}
                      {edu.gpa && ` • GPA: ${edu.gpa}`}
                    </p>
                    {edu.description && <p className="text-sm text-secondary-600 dark:text-secondary-400 mt-1">{edu.description}</p>}
                  </div>
                  {!readOnly && (
                    <div className="flex space-x-2">
                      <button onClick={() => handleEdit(edu.id)} className="p-1 hover:bg-secondary-200 dark:hover:bg-secondary-600 rounded transition-colors">
                        <Edit className="w-4 h-4 text-secondary-400" />
                      </button>
                      <button onClick={() => onDelete(edu.id)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors">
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
            Add Education
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              name="institution"
              value={formData.institution}
              onChange={handleChange}
              placeholder="Institution *"
              className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
              required
            />
            <input
              name="degree"
              value={formData.degree}
              onChange={handleChange}
              placeholder="Degree *"
              className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
              required
            />
            <input
              name="fieldOfStudy"
              value={formData.fieldOfStudy}
              onChange={handleChange}
              placeholder="Field of Study"
              className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
            />
            <input
              name="gpa"
              value={formData.gpa}
              onChange={handleChange}
              placeholder="GPA"
              className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
            />
            <input
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
            />
            <input
              type="date"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
              disabled={formData.isCurrent}
              className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white disabled:opacity-50"
            />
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
              <span>Currently studying</span>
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
          <button type="submit" className="mt-3 px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700 transition-colors flex items-center space-x-1">
            <Plus className="w-4 h-4" />
            <span>Add Education</span>
          </button>
        </form>
      )}
    </div>
  );
};

export default EducationForm;