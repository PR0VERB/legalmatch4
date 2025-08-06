import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Plus, 
  Edit, 
  Trash2, 
  Save,
  X,
  DollarSign,
  Repeat
} from 'lucide-react';
import { apiService } from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { toast } from 'react-hot-toast';
import type { LawyerAvailability, CalendarEvent } from '../../types';

import 'react-big-calendar/lib/css/react-big-calendar.css';

const localizer = momentLocalizer(moment);

const LawyerAvailabilityPage: React.FC = () => {
  // Mock lawyer data for demo purposes
  const lawyer = { id: 'demo-lawyer-1', lawyerId: 'demo-lawyer-1' };
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSlot, setEditingSlot] = useState<LawyerAvailability | null>(null);
  const [view, setView] = useState<'calendar' | 'list'>('calendar');

  // Fetch availability data
  const { data: availabilitySlots, isLoading } = useQuery({
    queryKey: ['lawyer-availability'],
    queryFn: () => apiService.getLawyerAvailabilitySlots(),
    enabled: !!lawyer,
  });

  // Fetch calendar events
  const { data: calendarEvents } = useQuery({
    queryKey: ['lawyer-calendar-events'],
    queryFn: () => {
      const startDate = moment().startOf('month').format('YYYY-MM-DD');
      const endDate = moment().endOf('month').format('YYYY-MM-DD');
      return apiService.getCalendarEvents(startDate, endDate);
    },
    enabled: !!lawyer,
  });

  // Update availability mutation
  const updateAvailabilityMutation = useMutation({
    mutationFn: (availability: LawyerAvailability[]) => 
      apiService.updateLawyerAvailability(availability),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lawyer-availability'] });
      toast.success('Availability updated successfully');
      setShowAddModal(false);
      setEditingSlot(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update availability');
    },
  });

  const daysOfWeek = [
    'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
  ];

  const timeSlots = Array.from({ length: 24 }, (_, i) => {
    const hour = i.toString().padStart(2, '0');
    return `${hour}:00`;
  });

  const handleAddAvailability = (data: Partial<LawyerAvailability>) => {
    const newSlot: LawyerAvailability = {
      id: Date.now().toString(),
      lawyerId: lawyer!.lawyerId,
      dayOfWeek: data.dayOfWeek!,
      startTime: data.startTime!,
      endTime: data.endTime!,
      isRecurring: data.isRecurring || false,
      specificDate: data.specificDate,
      hourlyRate: data.hourlyRate,
      isActive: true,
    };

    const updatedSlots = [...(availabilitySlots || []), newSlot];
    updateAvailabilityMutation.mutate(updatedSlots);
  };

  const handleEditAvailability = (data: Partial<LawyerAvailability>) => {
    if (!editingSlot) return;

    const updatedSlots = (availabilitySlots || []).map(slot =>
      slot.id === editingSlot.id ? { ...slot, ...data } : slot
    );
    updateAvailabilityMutation.mutate(updatedSlots);
  };

  const handleDeleteAvailability = (slotId: string) => {
    const updatedSlots = (availabilitySlots || []).filter(slot => slot.id !== slotId);
    updateAvailabilityMutation.mutate(updatedSlots);
  };

  const convertToCalendarEvents = (): CalendarEvent[] => {
    const events: CalendarEvent[] = [];

    // Add availability slots
    availabilitySlots?.forEach(slot => {
      if (slot.isRecurring) {
        // Generate recurring events for the current month
        const startOfMonth = moment().startOf('month');
        const endOfMonth = moment().endOf('month');
        
        for (let date = startOfMonth.clone(); date.isBefore(endOfMonth); date.add(1, 'day')) {
          if (date.day() === slot.dayOfWeek) {
            const startTime = moment(date).set({
              hour: parseInt(slot.startTime.split(':')[0]),
              minute: parseInt(slot.startTime.split(':')[1]),
            });
            const endTime = moment(date).set({
              hour: parseInt(slot.endTime.split(':')[0]),
              minute: parseInt(slot.endTime.split(':')[1]),
            });

            events.push({
              id: `${slot.id}-${date.format('YYYY-MM-DD')}`,
              title: `Available (R${slot.hourlyRate || 'Default'}/hr)`,
              start: startTime.toDate(),
              end: endTime.toDate(),
              type: 'availability',
            });
          }
        }
      } else if (slot.specificDate) {
        const date = moment(slot.specificDate);
        const startTime = moment(date).set({
          hour: parseInt(slot.startTime.split(':')[0]),
          minute: parseInt(slot.startTime.split(':')[1]),
        });
        const endTime = moment(date).set({
          hour: parseInt(slot.endTime.split(':')[0]),
          minute: parseInt(slot.endTime.split(':')[1]),
        });

        events.push({
          id: slot.id,
          title: `Available (R${slot.hourlyRate || 'Default'}/hr)`,
          start: startTime.toDate(),
          end: endTime.toDate(),
          type: 'availability',
        });
      }
    });

    // Add consultation events
    calendarEvents?.forEach(event => {
      events.push(event);
    });

    return events;
  };

  const eventStyleGetter = (event: CalendarEvent) => {
    let backgroundColor = '#3174ad';
    
    switch (event.type) {
      case 'availability':
        backgroundColor = '#10b981';
        break;
      case 'consultation':
        backgroundColor = '#3b82f6';
        break;
      case 'blocked':
        backgroundColor = '#ef4444';
        break;
      default:
        backgroundColor = '#6b7280';
    }

    return {
      style: {
        backgroundColor,
        borderRadius: '4px',
        opacity: 0.8,
        color: 'white',
        border: '0px',
        display: 'block',
      },
    };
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
          <h1 className="text-2xl font-bold text-neutral-900">Availability Management</h1>
          <p className="text-neutral-600 mt-1">Manage your consultation schedule and availability</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex bg-neutral-100 rounded-lg p-1">
            <button
              onClick={() => setView('calendar')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                view === 'calendar' 
                  ? 'bg-white text-neutral-900 shadow-sm' 
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Calendar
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
          <Button
            onClick={() => setShowAddModal(true)}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Add Availability
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg p-6 border border-neutral-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">Total Slots</p>
              <p className="text-2xl font-bold text-neutral-900 mt-1">
                {availabilitySlots?.length || 0}
              </p>
            </div>
            <CalendarIcon className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-neutral-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">This Week</p>
              <p className="text-2xl font-bold text-neutral-900 mt-1">12</p>
            </div>
            <Clock className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-neutral-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">Booked</p>
              <p className="text-2xl font-bold text-neutral-900 mt-1">8</p>
            </div>
            <CalendarIcon className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-neutral-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">Available</p>
              <p className="text-2xl font-bold text-neutral-900 mt-1">4</p>
            </div>
            <Clock className="w-8 h-8 text-amber-500" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      {view === 'calendar' ? (
        <div className="bg-white rounded-lg p-6 border border-neutral-200">
          <div style={{ height: '600px' }}>
            <Calendar
              localizer={localizer}
              events={convertToCalendarEvents()}
              startAccessor="start"
              endAccessor="end"
              style={{ height: '100%' }}
              eventPropGetter={eventStyleGetter}
              views={['month', 'week', 'day']}
              defaultView="week"
              step={30}
              timeslots={2}
              onSelectEvent={(event) => {
                // Handle event selection
                console.log('Selected event:', event);
              }}
              onSelectSlot={(slotInfo) => {
                // Handle slot selection for quick add
                setSelectedDate(slotInfo.start);
                setShowAddModal(true);
              }}
              selectable
            />
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-neutral-200">
          <div className="p-6 border-b border-neutral-200">
            <h3 className="text-lg font-semibold text-neutral-900">Availability Slots</h3>
          </div>
          <div className="divide-y divide-neutral-200">
            {availabilitySlots?.map((slot) => (
              <div key={slot.id} className="p-6 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    {slot.isRecurring ? (
                      <Repeat className="w-6 h-6 text-green-600" />
                    ) : (
                      <CalendarIcon className="w-6 h-6 text-green-600" />
                    )}
                  </div>
                  <div>
                    <div className="font-medium text-neutral-900">
                      {slot.isRecurring 
                        ? `Every ${daysOfWeek[slot.dayOfWeek]}`
                        : moment(slot.specificDate).format('MMMM D, YYYY')
                      }
                    </div>
                    <div className="text-sm text-neutral-600">
                      {slot.startTime} - {slot.endTime}
                      {slot.hourlyRate && (
                        <span className="ml-2 text-green-600 font-medium">
                          R{slot.hourlyRate}/hr
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingSlot(slot)}
                    leftIcon={<Edit className="w-4 h-4" />}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteAvailability(slot.id)}
                    leftIcon={<Trash2 className="w-4 h-4" />}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
            {(!availabilitySlots || availabilitySlots.length === 0) && (
              <div className="p-12 text-center">
                <CalendarIcon className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-neutral-900 mb-2">No availability slots</h3>
                <p className="text-neutral-600 mb-4">
                  Add your first availability slot to start accepting consultations.
                </p>
                <Button onClick={() => setShowAddModal(true)}>
                  Add Availability
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {(showAddModal || editingSlot) && (
        <AvailabilityModal
          slot={editingSlot}
          selectedDate={selectedDate}
          onSave={editingSlot ? handleEditAvailability : handleAddAvailability}
          onClose={() => {
            setShowAddModal(false);
            setEditingSlot(null);
          }}
          isLoading={updateAvailabilityMutation.isPending}
        />
      )}
    </div>
  );
};

// Availability Modal Component
interface AvailabilityModalProps {
  slot?: LawyerAvailability | null;
  selectedDate?: Date;
  onSave: (data: Partial<LawyerAvailability>) => void;
  onClose: () => void;
  isLoading: boolean;
}

const AvailabilityModal: React.FC<AvailabilityModalProps> = ({
  slot,
  selectedDate,
  onSave,
  onClose,
  isLoading,
}) => {
  const [formData, setFormData] = useState({
    dayOfWeek: slot?.dayOfWeek ?? (selectedDate ? selectedDate.getDay() : 1),
    startTime: slot?.startTime ?? '09:00',
    endTime: slot?.endTime ?? '17:00',
    isRecurring: slot?.isRecurring ?? true,
    specificDate: slot?.specificDate ?? (selectedDate ? moment(selectedDate).format('YYYY-MM-DD') : ''),
    hourlyRate: slot?.hourlyRate ?? undefined,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const daysOfWeek = [
    'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-neutral-900">
            {slot ? 'Edit Availability' : 'Add Availability'}
          </h3>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Type
            </label>
            <div className="flex space-x-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  checked={formData.isRecurring}
                  onChange={() => setFormData({ ...formData, isRecurring: true })}
                  className="mr-2"
                />
                Recurring
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  checked={!formData.isRecurring}
                  onChange={() => setFormData({ ...formData, isRecurring: false })}
                  className="mr-2"
                />
                One-time
              </label>
            </div>
          </div>

          {formData.isRecurring ? (
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Day of Week
              </label>
              <select
                value={formData.dayOfWeek}
                onChange={(e) => setFormData({ ...formData, dayOfWeek: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-neutral-300 rounded-md"
              >
                {daysOfWeek.map((day, index) => (
                  <option key={index} value={index}>{day}</option>
                ))}
              </select>
            </div>
          ) : (
            <Input
              label="Specific Date"
              type="date"
              value={formData.specificDate}
              onChange={(e) => setFormData({ ...formData, specificDate: e.target.value })}
            />
          )}

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Start Time"
              type="time"
              value={formData.startTime}
              onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
            />
            <Input
              label="End Time"
              type="time"
              value={formData.endTime}
              onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
            />
          </div>

          <Input
            label="Hourly Rate (Optional)"
            type="number"
            placeholder="Override default rate"
            value={formData.hourlyRate || ''}
            onChange={(e) => setFormData({ 
              ...formData, 
              hourlyRate: e.target.value ? parseInt(e.target.value) : undefined 
            })}
            leftIcon={<DollarSign className="w-4 h-4" />}
          />

          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              leftIcon={isLoading ? <LoadingSpinner size="sm" /> : <Save className="w-4 h-4" />}
            >
              {isLoading ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LawyerAvailabilityPage;