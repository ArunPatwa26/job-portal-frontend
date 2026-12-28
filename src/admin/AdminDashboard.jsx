import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiUsers, FiBriefcase, FiFileText, FiBarChart2, FiClock, FiDollarSign } from 'react-icons/fi';
import { RiBuilding4Line } from 'react-icons/ri';
import { BsPeople, BsGraphUp } from 'react-icons/bs';
import { toast } from 'react-hot-toast';
import config from '../config/config';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    users: 0,
    recruiters: 0,
    jobs: 0,
    activeJobs: 0,
    applicants: 0,
    posts: 0,
    companies: 0
  });
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentRecruiters, setRecentRecruiters] = useState([]);
  const [recentJobs, setRecentJobs] = useState([]);
  const [recentPosts, setRecentPosts] = useState([]);
  const [recentApplicants, setRecentApplicants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch all data in parallel
        const [usersRes, jobsRes, applicantsRes, postsRes] = await Promise.all([
          fetch(`${config.API_BASE_URL}api/users/`),
          fetch(`${config.API_BASE_URL}api/job/jobs`),
          fetch(`${config.API_BASE_URL}api/jobapply/all`),
          fetch(`${config.API_BASE_URL}api/jobpost/`)
        ]);

        const [usersData, jobsData, applicantsData, postsData] = await Promise.all([
          usersRes.json(),
          jobsRes.json(),
          applicantsRes.json(),
          postsRes.json()
        ]);

        // Filter out admin users and separate regular users from recruiters
        const filteredUsers = usersData.filter(user => user.role !== 'admin');
        const regularUsers = filteredUsers.filter(user => user.role === 'user');
        const recruiters = filteredUsers.filter(user => user.role === 'recruiter');

        // Get active jobs
        const activeJobs = jobsData.filter(job => job.active);

        // Get unique companies
        const companies = [...new Set(jobsData.map(job => job.company))];

        // Process applicants data to include user and job details
        const processedApplicants = applicantsData.map(applicant => ({
          ...applicant,
          user: {
            ...applicant.user,
            profilePicture: regularUsers.find(u => u._id === applicant.user._id)?.profilePicture || 
                          recruiters.find(r => r._id === applicant.user._id)?.profilePicture || ''
          },
          job: {
            ...applicant.job,
            companyLogo: jobsData.find(j => j._id === applicant.job._id)?.companylogo || ''
          }
        }));

        // Set stats
        setStats({
          users: regularUsers.length,
          recruiters: recruiters.length,
          jobs: jobsData.length,
          activeJobs: activeJobs.length,
          applicants: applicantsData.length,
          posts: postsData.length,
          companies: companies.length
        });

        // Get recent data (last 5)
        setRecentUsers(regularUsers.slice(0, 5));
        setRecentRecruiters(recruiters.slice(0, 5));
        setRecentJobs(jobsData.slice(0, 5));
        setRecentPosts(postsData.slice(0, 5));
        setRecentApplicants(processedApplicants.slice(0, 5));
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Failed to load dashboard data');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col gap-6">
          {/* Dashboard Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
            <p className="text-gray-600">Platform overview and recent activities</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard 
              icon={<FiUsers className="text-blue-500" size={24} />}
              title="Job Seekers"
              value={stats.users}
              change="+12%"
              link="/users"
            />
            <StatCard 
              icon={<BsPeople className="text-green-500" size={24} />}
              title="Recruiters"
              value={stats.recruiters}
              change="+8%"
              link="/recruiters"
            />
            <StatCard 
              icon={<FiBriefcase className="text-purple-500" size={24} />}
              title="Active Jobs"
              value={stats.activeJobs}
              change="+15%"
              link="/jobs"
            />
            <StatCard 
              icon={<FiFileText className="text-yellow-500" size={24} />}
              title="Applications"
              value={stats.applicants}
              change="+22%"
              link="/applicants"
            />
            <StatCard 
              icon={<RiBuilding4Line className="text-red-500" size={24} />}
              title="Companies"
              value={stats.companies}
              change="+5%"
              link="/companies"
            />
            <StatCard 
              icon={<BsGraphUp className="text-indigo-500" size={24} />}
              title="Community Posts"
              value={stats.posts}
              change="+18%"
              link="/posts"
            />
          </div>

          {/* Recent Activity Sections */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Recent Job Seekers */}
            <RecentActivityCard 
              title="Recent Job Seekers"
              icon={<FiUsers size={20} />}
              items={recentUsers}
              type="user"
              link="/users"
            />
            
            {/* Recent Recruiters */}
            <RecentActivityCard 
              title="Recent Recruiters"
              icon={<BsPeople size={20} />}
              items={recentRecruiters}
              type="recruiter"
              link="/recruiters"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Recent Jobs */}
            <RecentActivityCard 
              title="Recent Job Postings"
              icon={<FiBriefcase size={20} />}
              items={recentJobs}
              type="job"
              link="/jobs"
            />
            
            {/* Recent Applicants */}
            <RecentActivityCard 
              title="Recent Applications"
              icon={<FiFileText size={20} />}
              items={recentApplicants}
              type="applicant"
              link="/applicants"
            />
          </div>

          {/* Recent Posts */}
          <RecentActivityCard 
            title="Recent Community Posts"
            icon={<FiFileText size={20} />}
            items={recentPosts}
            type="post"
            link="/posts"
            fullWidth
          />
        </div>
      </div>
    </div>
  );
};

// Stat Card Component
const StatCard = ({ icon, title, value, change, link }) => {
  return (
    <Link to={link} className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="p-3 rounded-full bg-gray-100">
            {icon}
          </div>
          <div>
            <p className="text-gray-500 text-sm">{title}</p>
            <h3 className="text-2xl font-bold">{value}</h3>
          </div>
        </div>
        <span className={`text-sm ${change.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
          {change}
        </span>
      </div>
    </Link>
  );
};

// Recent Activity Card Component
const RecentActivityCard = ({ title, icon, items, type, link, fullWidth = false }) => {
  const getItemContent = (item) => {
    switch (type) {
      case 'user':
        return (
          <>
            <div className="flex items-center space-x-3">
              {item.profilePicture ? (
                <img 
                  src={item.profilePicture} 
                  alt={item.fullName} 
                  className="h-10 w-10 rounded-full object-cover"
                />
              ) : (
                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-medium">
                  {item.fullName?.charAt(0) || 'U'}
                </div>
              )}
              <div>
                <h4 className="font-medium">{item.fullName || 'New User'}</h4>
                <p className="text-sm text-gray-500">{item.email}</p>
              </div>
            </div>
            <span className="text-sm text-gray-500 capitalize">{item.role}</span>
          </>
        );
      case 'recruiter':
        return (
          <>
            <div className="flex items-center space-x-3">
              {item.profilePicture ? (
                <img 
                  src={item.profilePicture} 
                  alt={item.fullName} 
                  className="h-10 w-10 rounded-full object-cover"
                />
              ) : (
                <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-medium">
                  {item.fullName?.charAt(0) || 'R'}
                </div>
              )}
              <div>
                <h4 className="font-medium">{item.fullName || 'New Recruiter'}</h4>
                <p className="text-sm text-gray-500">{item.email}</p>
              </div>
            </div>
            <span className="text-sm text-gray-500">Recruiter</span>
          </>
        );
      case 'job':
        return (
          <>
            <div className="flex items-center space-x-3">
              {item.companylogo ? (
                <img 
                  src={item.companylogo} 
                  alt={item.company} 
                  className="h-10 w-10 rounded-md object-cover"
                />
              ) : (
                <div className="h-10 w-10 rounded-md bg-gray-100 flex items-center justify-center">
                  <RiBuilding4Line className="text-gray-400" size={20} />
                </div>
              )}
              <div>
                <h4 className="font-medium">{item.title || 'New Job'}</h4>
                <p className="text-sm text-gray-500">{item.company}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <FiDollarSign className="text-gray-400" />
              <span className="text-sm text-gray-500">{item.salaryRange || 'Not specified'}</span>
            </div>
          </>
        );
      case 'applicant':
        return (
          <>
            <div className="flex items-center space-x-3">
              {item.user.profilePicture ? (
                <img 
                  src={item.user.profilePicture} 
                  alt={item.user.fullName} 
                  className="h-10 w-10 rounded-full object-cover"
                />
              ) : (
                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-medium">
                  {item.user.fullName?.charAt(0) || 'A'}
                </div>
              )}
              <div>
                <h4 className="font-medium">{item.user.fullName || 'Applicant'}</h4>
                <p className="text-sm text-gray-500">Applied for: {item.job.title}</p>
              </div>
            </div>
            <span className={`text-sm px-2 py-1 rounded-full ${
              item.status === 'shortlisted' ? 'bg-green-100 text-green-800' :
              item.status === 'interviewed' ? 'bg-blue-100 text-blue-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {item.status}
            </span>
          </>
        );
      case 'post':
        return (
          <>
            <div className="flex items-center space-x-3">
              {item.user.profilePicture ? (
                <img 
                  src={item.user.profilePicture} 
                  alt={item.user.fullName} 
                  className="h-10 w-10 rounded-full object-cover"
                />
              ) : (
                <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-medium">
                  {item.user.fullName?.charAt(0) || 'P'}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h4 className="font-medium truncate">{item.user.fullName || 'User'}</h4>
                <p className="text-sm text-gray-500 truncate">
                  {item.description?.substring(0, 50) + (item.description?.length > 50 ? '...' : '') || 'New Post'}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <FiClock className="text-gray-400" />
              <span className="text-sm text-gray-500">
                {new Date(item.createdAt).toLocaleDateString()}
              </span>
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`bg-white rounded-lg shadow ${fullWidth ? 'w-full' : ''}`}>
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {icon}
          <h3 className="font-medium">{title}</h3>
        </div>
        <Link to={link} className="text-sm text-blue-500 hover:underline">
          View all
        </Link>
      </div>
      <div className="divide-y divide-gray-200">
        {items.length > 0 ? (
          items.map((item, index) => (
            <div key={index} className="p-4 flex items-center justify-between hover:bg-gray-50">
              {getItemContent(item)}
            </div>
          ))
        ) : (
          <div className="p-4 text-center text-gray-500">No {type.toLowerCase()} found</div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;