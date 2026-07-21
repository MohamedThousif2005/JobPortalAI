import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { companyService } from '../../services/companyService';
import {
  Building, Globe, MapPin, Users, Briefcase,
  Edit, Save, X, Upload, RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';

const CompanyProfile = () => {
  const { user } = useAuth();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    website: '',
    industry: '',
    size: '',
    location: '',
    logoUrl: ''
  });

  useEffect(() => {
    fetchCompany();
  }, []);

  const fetchCompany = async () => {
    setLoading(true);
    try {
      const companies = await companyService.getAllCompanies();
      const userCompany = companies.find(c => c.recruiterId === user?.id);
      if (userCompany) {
        setCompany(userCompany);
        setFormData({
          name: userCompany.name || '',
          description: userCompany.description || '',
          website: userCompany.website || '',
          industry: userCompany.industry || '',
          size: userCompany.size || '',
          location: userCompany.location || '',
          logoUrl: userCompany.logoUrl || ''
        });
      }
    } catch (error) {
      toast.error('Failed to load company profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      if (company) {
        await companyService.updateCompany(company.id, formData);
        toast.success('Company profile updated successfully');
      } else {
        await companyService.createCompany(formData);
        toast.success('Company profile created successfully');
      }
      setEditing(false);
      fetchCompany();
    } catch (error) {
      toast.error('Failed to save company profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (company) {
      setFormData({
        name: company.name || '',
        description: company.description || '',
        website: company.website || '',
        industry: company.industry || '',
        size: company.size || '',
        location: company.location || '',
        logoUrl: company.logoUrl || ''
      });
    } else {
      setFormData({
        name: '',
        description: '',
        website: '',
        industry: '',
        size: '',
        location: '',
        logoUrl: ''
      });
    }
    setEditing(false);
  };

  if (loading && !company) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900 dark:text-white">
            Company Profile
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            {company ? 'Manage your company details' : 'Create your company profile'}
          </p>
        </div>
        <div className="flex space-x-3">
          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              <Edit className="w-4 h-4" />
              <span>{company ? 'Edit' : 'Create'}</span>
            </button>
          ) : (
            <>
              <button
                onClick={handleSave}
                disabled={loading}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>Save</span>
              </button>
              <button
                onClick={handleCancel}
                className="flex items-center space-x-2 px-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors"
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
            </>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-6">
        <div className="space-y-6">
          {/* Logo */}
          <div className="flex items-center space-x-4">
            <div className="w-24 h-24 bg-secondary-100 dark:bg-secondary-700 rounded-lg flex items-center justify-center">
              {formData.logoUrl ? (
                <img src={formData.logoUrl} alt="Company Logo" className="w-full h-full object-contain rounded-lg" />
              ) : (
                <Building className="w-12 h-12 text-secondary-400" />
              )}
            </div>
            {editing && (
              <button className="flex items-center space-x-2 px-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors">
                <Upload className="w-4 h-4" />
                <span>Upload Logo</span>
              </button>
            )}
          </div>

          {/* Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300">
                Company Name *
              </label>
              {editing ? (
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full mt-1 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-700 dark:text-white"
                />
              ) : (
                <p className="mt-1 text-secondary-900 dark:text-white">{company?.name || 'Not set'}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300">
                Industry
              </label>
              {editing ? (
                <input
                  type="text"
                  name="industry"
                  value={formData.industry}
                  onChange={handleChange}
                  className="w-full mt-1 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-700 dark:text-white"
                />
              ) : (
                <p className="mt-1 text-secondary-900 dark:text-white">{company?.industry || 'Not set'}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300">
                Description
              </label>
              {editing ? (
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  className="w-full mt-1 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-700 dark:text-white resize-none"
                />
              ) : (
                <p className="mt-1 text-secondary-900 dark:text-white">{company?.description || 'No description'}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300">
                Website
              </label>
              {editing ? (
                <input
                  type="url"
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  className="w-full mt-1 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-700 dark:text-white"
                />
              ) : (
                <p className="mt-1 text-secondary-900 dark:text-white">{company?.website || 'Not set'}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300">
                Location
              </label>
              {editing ? (
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="w-full mt-1 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-700 dark:text-white"
                />
              ) : (
                <p className="mt-1 text-secondary-900 dark:text-white">{company?.location || 'Not set'}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300">
                Company Size
              </label>
              {editing ? (
                <select
                  name="size"
                  value={formData.size}
                  onChange={handleChange}
                  className="w-full mt-1 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-700 dark:text-white"
                >
                  <option value="">Select size</option>
                  <option value="1-10">1-10 employees</option>
                  <option value="11-50">11-50 employees</option>
                  <option value="51-200">51-200 employees</option>
                  <option value="201-500">201-500 employees</option>
                  <option value="501-1000">501-1000 employees</option>
                  <option value="1000+">1000+ employees</option>
                </select>
              ) : (
                <p className="mt-1 text-secondary-900 dark:text-white">{company?.size || 'Not set'}</p>
              )}
            </div>
          </div>

          {/* Company Status */}
          {company && (
            <div className="flex items-center space-x-4 pt-6 border-t border-secondary-200 dark:border-secondary-700">
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${company.isVerified ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                <span className="text-sm text-secondary-600 dark:text-secondary-400">
                  {company.isVerified ? 'Verified Company' : 'Pending Verification'}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Briefcase className="w-4 h-4 text-secondary-400" />
                <span className="text-sm text-secondary-600 dark:text-secondary-400">
                  Created: {new Date(company.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CompanyProfile;