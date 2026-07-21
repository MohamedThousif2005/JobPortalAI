import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/userService';
import {
  User, Mail, Phone, MapPin, Briefcase,
  Edit, Save, X, Camera, Linkedin, Github,
  Award, GraduationCap, Code, Upload,
  RefreshCw, CheckCircle, AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const ProfileManagement = () => {
  const { user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    bio: '',
    location: '',
    linkedinUrl: '',
    githubUrl: '',
    profilePictureUrl: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const data = await userService.getCurrentUser();
      setProfile({
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        email: data.email || '',
        phone: data.phone || '',
        bio: data.bio || '',
        location: data.location || '',
        linkedinUrl: data.linkedinUrl || '',
        githubUrl: data.githubUrl || '',
        profilePictureUrl: data.profilePictureUrl || ''
      });
    } catch (error) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await userService.updateUser(user.id, profile);
      await refreshUser();
      toast.success('Profile updated successfully');
      setEditing(false);
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    fetchProfile();
    setEditing(false);
  };

  const sections = [
    {
      title: 'Personal Information',
      icon: User,
      fields: [
        { name: 'firstName', label: 'First Name', type: 'text', required: true },
        { name: 'lastName', label: 'Last Name', type: 'text', required: true },
        { name: 'email', label: 'Email', type: 'email', required: true, disabled: true },
        { name: 'phone', label: 'Phone', type: 'tel' }
      ]
    },
    {
      title: 'Professional Information',
      icon: Briefcase,
      fields: [
        { name: 'bio', label: 'Bio', type: 'textarea', rows: 4 },
        { name: 'location', label: 'Location', type: 'text' },
        { name: 'linkedinUrl', label: 'LinkedIn URL', type: 'url' },
        { name: 'githubUrl', label: 'GitHub URL', type: 'url' }
      ]
    }
  ];

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between border-b border-[#E0EDE6] pb-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#1A1A1A]">
            Profile Management
          </h1>
          <p className="text-sm text-[#4A4A4A] mt-1 font-medium">
            Manage your personal and professional information
          </p>
        </div>
        <div className="flex space-x-3">
          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              className="btn-forest flex items-center space-x-2 text-sm font-semibold"
            >
              <Edit className="w-4 h-4" />
              <span>Edit Profile</span>
            </button>
          ) : (
            <>
              <button
                onClick={handleSave}
                disabled={loading}
                className="btn-forest flex items-center space-x-2 text-sm font-semibold disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>Save</span>
              </button>
              <button
                onClick={handleCancel}
                className="btn-pista-outline flex items-center space-x-2 text-sm font-semibold"
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Profile Picture */}
      <div className="bento-card p-7 mb-6">
        <div className="flex items-center space-x-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-[#B5D5C5]/40 text-[#2D5A3D] flex items-center justify-center overflow-hidden font-bold text-2xl">
              {profile.profilePictureUrl ? (
                <img src={profile.profilePictureUrl} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User className="w-12 h-12 text-[#2D5A3D]" />
              )}
            </div>
            {editing && (
              <button className="absolute bottom-0 right-0 p-2 bg-[#2D5A3D] text-white rounded-full hover:opacity-90 transition-opacity">
                <Camera className="w-4 h-4" />
              </button>
            )}
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#1A1A1A]">
              {profile.firstName} {profile.lastName}
            </h3>
            <p className="text-sm text-[#4A4A4A] font-medium">{profile.email}</p>
            <div className="flex space-x-3 mt-3">
              {profile.linkedinUrl && (
                <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-[#4A4A4A] hover:text-[#2D5A3D]">
                  <Linkedin className="w-4 h-4" />
                </a>
              )}
              {profile.githubUrl && (
                <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" className="text-[#4A4A4A] hover:text-[#2D5A3D]">
                  <Github className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Profile Sections */}
      <div className="space-y-6">
        {sections.map((section, index) => (
          <div key={index} className="bento-card p-7">
            <div className="flex items-center space-x-2.5 mb-6">
              <section.icon className="w-5 h-5 text-[#2D5A3D]" />
              <h2 className="text-xl font-bold text-[#1A1A1A]">
                {section.title}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {section.fields.map((field) => (
                <div key={field.name} className={field.name === 'bio' ? 'md:col-span-2' : ''}>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                    {field.label} {field.required && '*'}
                  </label>
                  {editing ? (
                    field.type === 'textarea' ? (
                      <textarea
                        name={field.name}
                        value={profile[field.name] || ''}
                        onChange={handleChange}
                        rows={field.rows || 3}
                        disabled={field.disabled}
                        className="w-full px-4 py-2.5 bg-white border border-[#E0EDE6] rounded-xl text-sm text-[#1A1A1A] focus:outline-none focus:border-[#7AB89A] resize-none"
                      />
                    ) : (
                      <input
                        type={field.type}
                        name={field.name}
                        value={profile[field.name] || ''}
                        onChange={handleChange}
                        disabled={field.disabled}
                        className="w-full px-4 py-2.5 bg-white border border-[#E0EDE6] rounded-xl text-sm text-[#1A1A1A] focus:outline-none focus:border-[#7AB89A]"
                      />
                    )
                  ) : (
                    <p className="mt-1.5 text-sm text-[#1A1A1A] font-semibold bg-[#F7F9F7]/60 px-4 py-2.5 rounded-lg border border-[#E0EDE6]/30">
                      {profile[field.name] || 'Not set'}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Skills Section */}
      <div className="bento-card p-7">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2.5">
            <Code className="w-5 h-5 text-[#2D5A3D]" />
            <h2 className="text-xl font-bold text-[#1A1A1A]">
              Skills
            </h2>
          </div>
          {editing && (
            <button className="text-xs font-bold text-[#2D5A3D] hover:underline">
              + Add Skills
            </button>
          )}
        </div>
        
        <div className="flex flex-wrap gap-2">
          {editing ? (
            <div className="w-full">
              <input
                type="text"
                placeholder="Add a skill and press Enter"
                className="w-full px-4 py-2.5 bg-white border border-[#E0EDE6] rounded-xl text-sm text-[#1A1A1A] focus:outline-none focus:border-[#7AB89A]"
              />
            </div>
          ) : (
            <div className="text-sm font-medium text-[#4A4A4A]">No skills added yet</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileManagement;