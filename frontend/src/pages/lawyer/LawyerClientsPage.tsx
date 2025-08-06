import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Users, 
  Search, 
  Filter, 
  Plus, 
  MessageSquare, 
  Calendar, 
  FileText, 
  Edit, 
  Trash2,
  Eye,
  Star,
  DollarSign,
  Clock,
  Phone,
  Mail,
  Tag
} from 'lucide-react';
import { apiService } from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { toast } from 'react-hot-toast';
import type { LawyerClient, LawyerNote, ClientIntakeSummary } from '../../types';

const LawyerClientsPage: React.FC = () => {
  // Mock lawyer data for demo purposes
  const lawyer = { id: 'demo-lawyer-1' };
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedClient, setSelectedClient] = useState<LawyerClient | null>(null);
  const [showAddNoteModal, setShowAddNoteModal] = useState(false);
  const [view, setView] = useState<'grid' | 'list'>('grid');

  // Fetch clients
  const { data: clients, isLoading } = useQuery({
    queryKey: ['lawyer-clients'],
    queryFn: () => apiService.getLawyerClients(),
    enabled: !!lawyer,
  });

  // Fetch intake summaries
  const { data: intakeSummaries } = useQuery({
    queryKey: ['client-intake-summaries'],
    queryFn: () => apiService.getClientIntakeSummaries(),
    enabled: !!lawyer,
  });

  // Add note mutation
  const addNoteMutation = useMutation({
    mutationFn: ({ clientId, note }: { clientId: string; note: Omit<LawyerNote, 'id' | 'createdAt' | 'updatedAt'> }) =>
      apiService.addClientNote(clientId, note),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lawyer-clients'] });
      toast.success('Note added successfully');
      setShowAddNoteModal(false);
    },
    onError: () => {
      toast.error('Failed to add note');
    },
  });

  const filteredClients = clients?.filter(client => {
    const matchesSearch = client.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         client.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         client.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || client.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const getClientIntake = (clientId: string) => {
    return intakeSummaries?.find(intake => intake.clientId === clientId);
  };

  const handleAddNote = (content: string, isPrivate: boolean) => {
    if (!selectedClient) return;
    
    addNoteMutation.mutate({
      clientId: selectedClient.id,
      note: {
        content,
        isPrivate,
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Client Management</h1>
          <p className="text-neutral-600 mt-1">Manage your client relationships and consultation history</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex bg-neutral-100 rounded-lg p-1">
            <button
              onClick={() => setView('grid')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                view === 'grid' 
                  ? 'bg-white text-neutral-900 shadow-sm' 
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Grid
            </button>
            <button
              onClick={() => setView('list')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                view === 'list' 
                  ? 'bg-white text-neutral-900 shadow-sm' 
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              List
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg p-6 border border-neutral-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">Total Clients</p>
              <p className="text-2xl font-bold text-neutral-900 mt-1">{clients?.length || 0}</p>
            </div>
            <Users className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-neutral-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">Active Clients</p>
              <p className="text-2xl font-bold text-neutral-900 mt-1">
                {clients?.filter(c => c.status === 'active').length || 0}
              </p>
            </div>
            <Users className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-neutral-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">Total Revenue</p>
              <p className="text-2xl font-bold text-neutral-900 mt-1">
                R{clients?.reduce((sum, client) => sum + client.totalSpent, 0).toLocaleString() || '0'}
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-neutral-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">Avg. Consultations</p>
              <p className="text-2xl font-bold text-neutral-900 mt-1">
                {clients?.length ? Math.round(clients.reduce((sum, client) => sum + client.totalConsultations, 0) / clients.length) : 0}
              </p>
            </div>
            <Calendar className="w-8 h-8 text-amber-500" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg p-6 border border-neutral-200">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="Search clients..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-md"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-neutral-300 rounded-md"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="blocked">Blocked</option>
          </select>
          <Button variant="outline" leftIcon={<Filter className="w-4 h-4" />}>
            More Filters
          </Button>
        </div>
      </div>

      {/* Clients Display */}
      {view === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClients.map((client) => {
            const intake = getClientIntake(client.id);
            return (
              <div key={client.id} className="bg-white rounded-lg p-6 border border-neutral-200 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-primary-600 font-medium">
                        {client.firstName.charAt(0)}{client.lastName.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-neutral-900">
                        {client.firstName} {client.lastName}
                      </h3>
                      <p className="text-sm text-neutral-600">{client.email}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    client.status === 'active' 
                      ? 'bg-green-100 text-green-800'
                      : client.status === 'inactive'
                      ? 'bg-neutral-100 text-neutral-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {client.status}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-neutral-600">Consultations</span>
                    <span className="font-medium">{client.totalConsultations}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-neutral-600">Total Spent</span>
                    <span className="font-medium">R{client.totalSpent.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-neutral-600">Last Consultation</span>
                    <span className="font-medium">
                      {client.lastConsultation 
                        ? new Date(client.lastConsultation).toLocaleDateString()
                        : 'Never'
                      }
                    </span>
                  </div>
                </div>

                {intake && (
                  <div className="mb-4 p-3 bg-neutral-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-neutral-900">Latest Inquiry</span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        intake.urgency === 'high' 
                          ? 'bg-red-100 text-red-800'
                          : intake.urgency === 'medium'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {intake.urgency}
                      </span>
                    </div>
                    <p className="text-sm text-neutral-600 line-clamp-2">
                      {intake.description}
                    </p>
                    <div className="mt-2 text-xs text-neutral-500">
                      {intake.practiceArea} • {new Date(intake.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                )}

                {client.tags && client.tags.length > 0 && (
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-1">
                      {client.tags.slice(0, 3).map((tag, index) => (
                        <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                          {tag}
                        </span>
                      ))}
                      {client.tags.length > 3 && (
                        <span className="px-2 py-1 bg-neutral-100 text-neutral-600 text-xs rounded-full">
                          +{client.tags.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedClient(client)}
                    leftIcon={<Eye className="w-4 h-4" />}
                  >
                    View
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<MessageSquare className="w-4 h-4" />}
                  >
                    Message
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedClient(client);
                      setShowAddNoteModal(true);
                    }}
                    leftIcon={<Plus className="w-4 h-4" />}
                  >
                    Note
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-neutral-200">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                    Client
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                    Consultations
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                    Total Spent
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                    Last Consultation
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-neutral-200">
                {filteredClients.map((client) => (
                  <tr key={client.id} className="hover:bg-neutral-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                          <span className="text-primary-600 font-medium text-sm">
                            {client.firstName.charAt(0)}{client.lastName.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-neutral-900">
                            {client.firstName} {client.lastName}
                          </div>
                          <div className="text-sm text-neutral-500">
                            Client since {new Date(client.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-neutral-900">{client.email}</div>
                      {client.phone && (
                        <div className="text-sm text-neutral-500">{client.phone}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-neutral-900">
                        {client.totalConsultations}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-neutral-900">
                        R{client.totalSpent.toLocaleString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">
                      {client.lastConsultation 
                        ? new Date(client.lastConsultation).toLocaleDateString()
                        : 'Never'
                      }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        client.status === 'active' 
                          ? 'bg-green-100 text-green-800'
                          : client.status === 'inactive'
                          ? 'bg-neutral-100 text-neutral-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {client.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setSelectedClient(client)}
                          className="text-primary-600 hover:text-primary-900"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="text-blue-600 hover:text-blue-900">
                          <MessageSquare className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedClient(client);
                            setShowAddNoteModal(true);
                          }}
                          className="text-green-600 hover:text-green-900"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {filteredClients.length === 0 && (
        <div className="bg-white rounded-lg p-12 text-center border border-neutral-200">
          <Users className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-neutral-900 mb-2">No clients found</h3>
          <p className="text-neutral-600">
            {searchTerm || statusFilter !== 'all' 
              ? 'Try adjusting your search or filter criteria.'
              : 'Your clients will appear here once you start accepting consultations.'
            }
          </p>
        </div>
      )}

      {/* Client Detail Modal */}
      {selectedClient && !showAddNoteModal && (
        <ClientDetailModal
          client={selectedClient}
          intake={getClientIntake(selectedClient.id)}
          onClose={() => setSelectedClient(null)}
          onAddNote={() => setShowAddNoteModal(true)}
        />
      )}

      {/* Add Note Modal */}
      {showAddNoteModal && selectedClient && (
        <AddNoteModal
          client={selectedClient}
          onSave={handleAddNote}
          onClose={() => {
            setShowAddNoteModal(false);
            setSelectedClient(null);
          }}
          isLoading={addNoteMutation.isPending}
        />
      )}
    </div>
  );
};

// Client Detail Modal
interface ClientDetailModalProps {
  client: LawyerClient;
  intake?: ClientIntakeSummary;
  onClose: () => void;
  onAddNote: () => void;
}

const ClientDetailModal: React.FC<ClientDetailModalProps> = ({ client, intake, onClose, onAddNote }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-neutral-900">
            {client.firstName} {client.lastName}
          </h3>
          <button onClick={onClose} className="text-neutral-400 hover:text-neutral-600">
            ×
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <h4 className="font-medium text-neutral-900 mb-3">Contact Information</h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-neutral-400" />
                <span className="text-sm text-neutral-600">{client.email}</span>
              </div>
              {client.phone && (
                <div className="flex items-center space-x-2">
                  <Phone className="w-4 h-4 text-neutral-400" />
                  <span className="text-sm text-neutral-600">{client.phone}</span>
                </div>
              )}
            </div>
          </div>

          <div>
            <h4 className="font-medium text-neutral-900 mb-3">Statistics</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-neutral-600">Total Consultations</span>
                <span className="text-sm font-medium">{client.totalConsultations}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-neutral-600">Total Spent</span>
                <span className="text-sm font-medium">R{client.totalSpent.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-neutral-600">Client Since</span>
                <span className="text-sm font-medium">{new Date(client.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>

        {intake && (
          <div className="mb-6">
            <h4 className="font-medium text-neutral-900 mb-3">Latest Inquiry</h4>
            <div className="bg-neutral-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-neutral-900">{intake.practiceArea}</span>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  intake.urgency === 'high' 
                    ? 'bg-red-100 text-red-800'
                    : intake.urgency === 'medium'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-green-100 text-green-800'
                }`}>
                  {intake.urgency} priority
                </span>
              </div>
              <p className="text-sm text-neutral-600 mb-2">{intake.description}</p>
              {intake.budget && (
                <div className="text-sm text-neutral-500">
                  Budget: R{intake.budget.min.toLocaleString()} - R{intake.budget.max.toLocaleString()}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="mb-6">
          <h4 className="font-medium text-neutral-900 mb-3">Notes</h4>
          <div className="space-y-3 max-h-40 overflow-y-auto">
            {client.notes?.map((note) => (
              <div key={note.id} className="bg-neutral-50 rounded-lg p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-neutral-500">
                    {new Date(note.createdAt).toLocaleDateString()}
                  </span>
                  {note.isPrivate && (
                    <span className="px-2 py-1 bg-amber-100 text-amber-800 text-xs rounded-full">
                      Private
                    </span>
                  )}
                </div>
                <p className="text-sm text-neutral-700">{note.content}</p>
              </div>
            )) || (
              <p className="text-sm text-neutral-500">No notes yet</p>
            )}
          </div>
        </div>

        <div className="flex justify-end space-x-3">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button onClick={onAddNote} leftIcon={<Plus className="w-4 h-4" />}>
            Add Note
          </Button>
        </div>
      </div>
    </div>
  );
};

// Add Note Modal
interface AddNoteModalProps {
  client: LawyerClient;
  onSave: (content: string, isPrivate: boolean) => void;
  onClose: () => void;
  isLoading: boolean;
}

const AddNoteModal: React.FC<AddNoteModalProps> = ({ client, onSave, onClose, isLoading }) => {
  const [content, setContent] = useState('');
  const [isPrivate, setIsPrivate] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim()) {
      onSave(content.trim(), isPrivate);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold text-neutral-900 mb-4">
          Add Note for {client.firstName} {client.lastName}
        </h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Note Content
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
              placeholder="Enter your note..."
              required
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="isPrivate"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
              className="mr-2 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
            />
            <label htmlFor="isPrivate" className="text-sm text-neutral-700">
              Private note (only visible to you)
            </label>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !content.trim()}
              leftIcon={isLoading ? <LoadingSpinner size="sm" /> : <Plus className="w-4 h-4" />}
            >
              {isLoading ? 'Adding...' : 'Add Note'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LawyerClientsPage;