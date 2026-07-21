import React, { useState } from 'react';
import {
  Code, Plus, Trash2, Edit, Save, X,
  Star
} from 'lucide-react';
import toast from 'react-hot-toast';

const SkillForm = ({ skills, onUpdate, onAdd, onDelete, readOnly }) => {
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    proficiencyLevel: 'INTERMEDIATE',
    yearsExperience: 0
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
    if (!formData.name) {
      toast.error('Please enter a skill name');
      return;
    }
    onAdd(formData);
    setFormData({
      name: '',
      proficiencyLevel: 'INTERMEDIATE',
      yearsExperience: 0
    });
    toast.success('Skill added successfully');
  };

  const handleEdit = (id) => {
    const skill = skills.find(s => s.id === id);
    setFormData(skill);
    setEditing(id);
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    onUpdate(editing, formData);
    setEditing(null);
    toast.success('Skill updated successfully');
  };

  const proficiencyLevels = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'];

  const getProficiencyColor = (level) => {
    const colors = {
      'BEGINNER': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      'INTERMEDIATE': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      'ADVANCED': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      'EXPERT': 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'
    };
    return colors[level] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
  };

  return (
    <div className="space-y-4">
      {skills && skills.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {skills.map((skill) => (
            <div key={skill.id} className="bg-secondary-50 dark:bg-secondary-700/50 rounded-lg px-4 py-2 flex items-center space-x-2">
              {editing === skill.id ? (
                <form onSubmit={handleUpdate} className="flex items-center space-x-2">
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="px-2 py-1 border border-secondary-300 dark:border-secondary-600 rounded focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
                  />
                  <select
                    name="proficiencyLevel"
                    value={formData.proficiencyLevel}
                    onChange={handleChange}
                    className="px-2 py-1 border border-secondary-300 dark:border-secondary-600 rounded focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
                  >
                    {proficiencyLevels.map(level => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    name="yearsExperience"
                    value={formData.yearsExperience}
                    onChange={handleChange}
                    min="0"
                    className="w-16 px-2 py-1 border border-secondary-300 dark:border-secondary-600 rounded focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-600 dark:text-white"
                  />
                  <button type="submit" className="p-1 text-green-600 hover:bg-green-100 dark:hover:bg-green-900/20 rounded transition-colors">
                    <Save className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => setEditing(null)} className="p-1 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <>
                  <span className="font-medium text-secondary-900 dark:text-white">{skill.name}</span>
                  <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getProficiencyColor(skill.proficiencyLevel)}`}>
                    {skill.proficiencyLevel}
                  </span>
                  {skill.yearsExperience > 0 && (
                    <span className="text-xs text-secondary-500 dark:text-secondary-400">
                      {skill.yearsExperience} yrs
                    </span>
                  )}
                  {!readOnly && (
                    <>
                      <button onClick={() => handleEdit(skill.id)} className="p-1 hover:bg-secondary-200 dark:hover:bg-secondary-600 rounded transition-colors">
                        <Edit className="w-3 h-3 text-secondary-400" />
                      </button>
                      <button onClick={() => onDelete(skill.id)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors">
                        <Trash2 className="w-3 h-3 text-red-500" />
                      </button>
                    </>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {!readOnly && editing === null && (
        <form onSubmit={handleSubmit} className="flex items-center space-x-2 flex-wrap gap-2">
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Skill name *"
            className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-700 dark:text-white"
            required
          />
          <select
            name="proficiencyLevel"
            value={formData.proficiencyLevel}
            onChange={handleChange}
            className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-700 dark:text-white"
          >
            {proficiencyLevels.map(level => (
              <option key={level} value={level}>{level}</option>
            ))}
          </select>
          <input
            type="number"
            name="yearsExperience"
            value={formData.yearsExperience}
            onChange={handleChange}
            placeholder="Years"
            min="0"
            className="w-20 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-700 dark:text-white"
          />
          <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center space-x-1">
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </form>
      )}
    </div>
  );
};

export default SkillForm;