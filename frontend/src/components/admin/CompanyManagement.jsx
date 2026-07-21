import React, { useState, useEffect } from 'react';
import { 
  Search, Building, CheckCircle, XCircle, 
  Eye, Edit, Trash2, RefreshCw
} from 'lucide-react';
import { companyService } from '../../services/companyService';
import toast from 'react-hot-toast';

const CompanyManagement = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const data = await companyService.getAllCompanies();
      setCompanies(data);
    } catch (error) {
      toast.error('Failed to fetch companies');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCompany = async (id) => {
    try {
      await companyService.verifyCompany(id);
      toast.success('Company verified successfully');
      fetchCompanies();
    } catch (error) {
      toast.error('Failed to verify company');
    }
  };

  const handleDeleteCompany = async (id) => {
    if (!window.confirm('Are you sure you want to delete this company?')) return;
    try {
      await companyService.deleteCompany(id);
      toast.success('Company deleted successfully');
      fetchCompanies();
    } catch (error) {
      toast.error('Failed to delete company');
    }
  };

  const filteredCompanies = companies.filter(company =>
    company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    company.industry?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    company.location?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900 dark:text-white">
            Company Management
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            Manage all registered companies
          </p>
        </div>
        <button
          onClick={fetchCompanies}
          className="flex items-center space-x-2 px-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-secondary-400" />
          <input
            type="text"
            placeholder="Search companies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-800 dark:text-white"
          />
        </div>
      </div>

      {/* Company Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="spinner"></div>
        </div>
      ) : filteredCompanies.length === 0 ? (
        <div className="text-center py-12 text-secondary-500 dark:text-secondary-400">
          No companies found
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCompanies.map((company) => (
            <div key={company.id} className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-6 hover:shadow-lg transition-all">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center">
                    <span className="text-lg font-bold text-primary-600 dark:text-primary-400">
                      {company.name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-secondary-900 dark:text-white">
                      {company.name}
                    </h3>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400">
                      {company.industry || 'N/A'}
                    </p>
                  </div>
                </div>
                <div className="flex space-x-1">
                  <button className="p-1 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded">
                    <Eye className="w-4 h-4 text-secondary-400" />
                  </button>
                  <button className="p-1 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded">
                    <Edit className="w-4 h-4 text-secondary-400" />
                  </button>
                  <button
                    onClick={() => handleDeleteCompany(company.id)}
                    className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-2 text-sm">
                <p className="text-secondary-600 dark:text-secondary-400">
                  {company.location || 'Location not specified'}
                </p>
                <p className="text-secondary-600 dark:text-secondary-400">
                  {company.size || 'Size not specified'}
                </p>
                {company.website && (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 hover:text-primary-700 dark:text-primary-400"
                  >
                    Visit Website
                  </a>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between pt-4 border-t border-secondary-200 dark:border-secondary-700">
                <div className="flex items-center">
                  {company.isVerified ? (
                    <span className="flex items-center text-green-600 dark:text-green-400 text-sm">
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Verified
                    </span>
                  ) : (
                    <span className="flex items-center text-yellow-600 dark:text-yellow-400 text-sm">
                      <XCircle className="w-4 h-4 mr-1" />
                      Pending
                    </span>
                  )}
                </div>
                {!company.isVerified && (
                  <button
                    onClick={() => handleVerifyCompany(company.id)}
                    className="px-3 py-1 text-sm bg-primary-600 text-white rounded hover:bg-primary-700 transition-colors"
                  >
                    Verify
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CompanyManagement;