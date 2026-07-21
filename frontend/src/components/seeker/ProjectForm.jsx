import React, { useState } from 'react';
import {
  FolderGit2, Calendar, Link,
  Plus, Trash2, Edit, Save, X,
  Code
} from 'lucide-react';
import toast from 'react-hot-toast';

const ProjectForm = ({ projects, onUpdate, onAdd, onDelete, readOnly }) => {
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    technologiesUsed: '',
    projectUrl: '',
    githubUrl: '',
    startDate: '',
    endDate: '',
    isCurrent: false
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
    if (!formData.name) {
      toast.error('Please enter a project name');
      return;
    }
    onAdd(formData);
    setFormData({
      name: '',
      description: '',
      technologiesUsed: '',
      projectUrl: '',
      githubUrl: '',
      startDate: '',
      endDate: '',
      isCurrent: false
    });
    toast.success('Project added successfully');
  };

  const handleEdit = (id) => {
    const project = projects.find(p => p.id === id);
    setFormData(project);
    setEditing(id);
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    onUpdate(editing, formData);
    setEditing(null);
    toast.success('Project updated successfully');
  };

  return (
    <div className="space-y-4">
      {projects && projects.length > 0 && (
        <div className="space-y-3">
          {projects.map((project) => (
            <div key={project.id} className="bg-secondary-50 dark:bg-secondary-700/50 rounded-lg p-4">
              {editing === project.id ? (
                <form onSubmit={handleUpdate} className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Project Name *"
                      className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
                      required
                    />
                    <input
                      name="technologiesUsed"
                      value={formData.technologiesUsed}
                      onChange={handleChange}
                      placeholder="Technologies (comma separated)"
                      className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
                    />
                    <input
                      type="url"
                      name="projectUrl"
                      value={formData.projectUrl}
                      onChange={handleChange}
                      placeholder="Project URL"
                      className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
                    />
                    <input
                      type="url"
                      name="githubUrl"
                      value={formData.githubUrl}
                      onChange={handleChange}
                      placeholder="GitHub URL"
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
                      <span>Currently working on this</span>
                    </label>
                  </div>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Description"
                    rows={3}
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
                  <div className="flex-1">
                    <h4 className="font-semibold text-secondary-900 dark:text-white">{project.name}</h4>
                    <p className="text-sm text-secondary-600 dark:text-secondary-400">{project.description}</p>
                    {project.technologiesUsed && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {project.technologiesUsed.split(',').map((tech, i) => (
                          <span key={i} className="px-2 py-0.5 text-xs bg-secondary-200 dark:bg-secondary-600 text-secondary-700 dark:text-secondary-300 rounded-full">
                            {tech.trim()}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center space-x-4 mt-2">
                      {project.projectUrl && (
                        <a href={project.projectUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary-600 hover:text-primary-700 dark:text-primary-400 flex items-center">
                          <Link className="w-3 h-3 mr-1" />
                          Live Demo
                        </a>
                      )}
                      {project.githubUrl && (
                        <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary-600 hover:text-primary-700 dark:text-primary-400 flex items-center">
                          <Code className="w-3 h-3 mr-1" />
                          GitHub
                        </a>
                      )}
                      {(project.startDate || project.endDate) && (
                        <span className="text-xs text-secondary-500 dark:text-secondary-400">
                          {project.startDate && new Date(project.startDate).getFullYear()}
                          {project.endDate && ` - ${new Date(project.endDate).getFullYear()}`}
                          {project.isCurrent && ' - Present'}
                        </span>
                      )}
                    </div>
                  </div>
                  {!readOnly && (
                    <div className="flex space-x-2">
                      <button onClick={() => handleEdit(project.id)} className="p-1 hover:bg-secondary-200 dark:hover:bg-secondary-600 rounded transition-colors">
                        <Edit className="w-4 h-4 text-secondary-400" />
                      </button>
                      <button onClick={() => onDelete(project.id)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors">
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
            <FolderGit2 className="w-4 h-4 mr-1" />
            Add Project
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Project Name *"
              className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
              required
            />
            <input
              name="technologiesUsed"
              value={formData.technologiesUsed}
              onChange={handleChange}
              placeholder="Technologies (comma separated)"
              className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
            />
            <input
              type="url"
              name="projectUrl"
              value={formData.projectUrl}
              onChange={handleChange}
              placeholder="Project URL"
              className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
            />
            <input
              type="url"
              name="githubUrl"
              value={formData.githubUrl}
              onChange={handleChange}
              placeholder="GitHub URL"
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
              <span>Currently working on this</span>
            </label>
          </div>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Description"
            rows={3}
            className="w-full mt-3 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white resize-none"
          />
          <button type="submit" className="mt-3 px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700 transition-colors flex items-center space-x-1">
            <Plus className="w-4 h-4" />
            <span>Add Project</span>
          </button>
        </form>
      )}
    </div>
  );
};

export default ProjectForm;