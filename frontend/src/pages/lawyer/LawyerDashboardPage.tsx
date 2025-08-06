import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  TrendingUp,
  Users,
  Calendar,
  DollarSign,
  Clock,
  Star,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { apiService } from '../../services/api';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const LawyerDashboardPage: React.FC = () => {
  // Mock lawyer data for demo purposes (no authentication required)
  const lawyer = {
    firstName: 'Demo',
    lastName: 'Lawyer',
    verificationStatus: 'verified' as const
  };

  const { data: dashboardStats, isLoading } = useQuery({
    queryKey: ['lawyer-dashboard-stats'],
    queryFn: () => apiService.getLawyerDashboardStats(),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const stats = [
    {
      name: 'Total Earnings',
      value: `R${dashboardStats?.totalEarnings?.toLocaleString() || '0'}`,
      change: '+12.5%',
      changeType: 'positive' as const,
      icon: DollarSign,
    },
    {
      name: 'This Month',
      value: `R${dashboardStats?.monthlyEarnings?.toLocaleString() || '0'}`,
      change: '+8.2%',
      changeType: 'positive' as const,
      icon: TrendingUp,
    },
    {
      name: 'Consultations',
      value: dashboardStats?.totalConsultations?.toString() || '0',
      change: '+15.3%',
      changeType: 'positive' as const,
      icon: Users,
    },
    {
      name: 'Avg Rating',
      value: dashboardStats?.averageRating?.toFixed(1) || '0.0',
      change: '+0.2',
      changeType: 'positive' as const,
      icon: Star,
    },
  ];

  const quickActions = [
    {
      name: 'Set Availability',
      description: 'Update your schedule',
      href: '/lawyer/availability',
      icon: Calendar,
      color: 'bg-blue-500',
    },
    {
      name: 'View Messages',
      description: 'Check client messages',
      href: '/lawyer/messages',
      icon: MessageSquare,
      color: 'bg-green-500',
    },
    {
      name: 'Manage Profile',
      description: 'Update your profile',
      href: '/lawyer/profile',
      icon: Users,
      color: 'bg-purple-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">
              Welcome back, {lawyer?.firstName}!
            </h1>
            <p className="text-primary-100 mt-1">
              Here's what's happening with your practice today.
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-primary-100">Response Time</div>
            <div className="text-2xl font-bold">
              {dashboardStats?.responseTime || 0} min
            </div>
          </div>
        </div>
      </div>

      {/* Verification Alert */}
      {lawyer?.verificationStatus !== 'verified' && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex items-start">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 mr-3" />
            <div>
              <h3 className="text-sm font-medium text-amber-800">
                Verification {lawyer?.verificationStatus === 'pending' ? 'Pending' : 'Required'}
              </h3>
              <p className="text-sm text-amber-700 mt-1">
                {lawyer?.verificationStatus === 'pending' 
                  ? 'Your documents are being reviewed. You\'ll be notified once verification is complete.'
                  : 'Complete your verification to start accepting consultations.'
                }
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="bg-white rounded-lg p-6 border border-neutral-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-neutral-600">{stat.name}</p>
                  <p className="text-2xl font-bold text-neutral-900 mt-1">{stat.value}</p>
                </div>
                <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center">
                  <Icon className="w-6 h-6 text-primary-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center">
                <span className={`text-sm font-medium ${
                  stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stat.change}
                </span>
                <span className="text-sm text-neutral-500 ml-2">from last month</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Earnings Chart */}
        <div className="bg-white rounded-lg p-6 border border-neutral-200">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Earnings Overview</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dashboardStats?.chartData?.earnings || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#3B82F6" 
                  strokeWidth={2}
                  dot={{ fill: '#3B82F6' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Consultations Chart */}
        <div className="bg-white rounded-lg p-6 border border-neutral-200">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Consultations</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dashboardStats?.chartData?.consultations || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#10B981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="bg-white rounded-lg p-6 border border-neutral-200">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <a
                  key={action.name}
                  href={action.href}
                  className="flex items-center p-3 rounded-lg hover:bg-neutral-50 transition-colors"
                >
                  <div className={`w-10 h-10 ${action.color} rounded-lg flex items-center justify-center mr-3`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-medium text-neutral-900">{action.name}</div>
                    <div className="text-sm text-neutral-500">{action.description}</div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>

        {/* Upcoming Consultations */}
        <div className="lg:col-span-2 bg-white rounded-lg p-6 border border-neutral-200">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Upcoming Consultations</h3>
          <div className="space-y-4">
            {dashboardStats?.upcomingConsultations?.slice(0, 3).map((consultation) => (
              <div key={consultation.id} className="flex items-center justify-between p-4 bg-neutral-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <div className="font-medium text-neutral-900">
                      {consultation.lawyer?.firstName} {consultation.lawyer?.lastName}
                    </div>
                    <div className="text-sm text-neutral-500">
                      {new Date(consultation.scheduledAt).toLocaleDateString()} at{' '}
                      {new Date(consultation.scheduledAt).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                    {consultation.status}
                  </span>
                  <Clock className="w-4 h-4 text-neutral-400" />
                  <span className="text-sm text-neutral-500">{consultation.duration}min</span>
                </div>
              </div>
            )) || (
              <div className="text-center py-8 text-neutral-500">
                <Calendar className="w-12 h-12 mx-auto mb-3 text-neutral-300" />
                <p>No upcoming consultations</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Messages */}
      <div className="bg-white rounded-lg p-6 border border-neutral-200">
        <h3 className="text-lg font-semibold text-neutral-900 mb-4">Recent Messages</h3>
        <div className="space-y-4">
          {dashboardStats?.recentMessages?.slice(0, 5).map((message) => (
            <div key={message.id} className="flex items-start space-x-3 p-3 hover:bg-neutral-50 rounded-lg">
              <div className="w-8 h-8 bg-neutral-200 rounded-full flex items-center justify-center">
                <MessageSquare className="w-4 h-4 text-neutral-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-neutral-900">
                    Client Message
                  </p>
                  <p className="text-xs text-neutral-500">
                    {new Date(message.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <p className="text-sm text-neutral-600 truncate mt-1">
                  {message.content}
                </p>
              </div>
            </div>
          )) || (
            <div className="text-center py-8 text-neutral-500">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 text-neutral-300" />
              <p>No recent messages</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LawyerDashboardPage;