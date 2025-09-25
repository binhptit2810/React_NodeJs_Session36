import FilterControls from './components/FilterControls';
import TaskForm from './components/TaskForm';
import TaskItem from './components/TaskItem';
import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Button,
} from '@mui/material';

interface Task {
  id: number;
  taskName: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
}

const API_URL = 'http://localhost:8080/tasks';

const App = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filters, setFilters] = useState({
    status: 'all',
    priority: 'all',
    search: '',
  });
  const [loading, setLoading] = useState(false);

  const [openConfirm, setOpenConfirm] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await axios.get<Task[]>(API_URL);
      setTasks(res.data);
    } catch (err) {
      console.error('Lỗi load tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (title: string, priority: 'low' | 'medium' | 'high') => {
    try {
      setLoading(true);
      const newTask = { taskName: title, completed: false, priority };
      const res = await axios.post<Task>(API_URL, newTask);
      setTasks((prev) => [...prev, res.data]);
    } catch (err) {
      console.error('Lỗi thêm task:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (
    id: number,
    title: string,
    priority: 'low' | 'medium' | 'high'
  ) => {
    try {
      setLoading(true);
      const task = tasks.find((t) => t.id === id);
      if (!task) return;
      const updated = { ...task, taskName: title, priority };
      const res = await axios.put<Task>(`${API_URL}/${id}`, updated);
      setTasks((prev) => prev.map((t) => (t.id === id ? res.data : t)));
      setEditingTask(null);
    } catch (err) {
      console.error('Lỗi cập nhật task:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (id: number) => {
    try {
      setLoading(true);
      const task = tasks.find((t) => t.id === id);
      if (!task) return;
      const updated = { ...task, completed: !task.completed };
      const res = await axios.put<Task>(`${API_URL}/${id}`, updated);
      setTasks((prev) => prev.map((t) => (t.id === id ? res.data : t)));
    } catch (err) {
      console.error('Lỗi toggle task:', err);
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = (task: Task) => {
    setTaskToDelete(task);
    setOpenConfirm(true);
  };

  const handleDeleteConfirmed = async () => {
    if (!taskToDelete) return;
    try {
      setLoading(true);
      await axios.delete(`${API_URL}/${taskToDelete.id}`);
      setTasks((prev) => prev.filter((t) => t.id !== taskToDelete.id));
    } catch (err) {
      console.error('Lỗi xóa task:', err);
    } finally {
      setLoading(false);
      setOpenConfirm(false);
      setTaskToDelete(null);
    }
  };

  const filteredTasks = tasks.filter((t) => {
    const matchStatus =
      filters.status === 'all' ||
      (filters.status === 'completed' && t.completed) ||
      (filters.status === 'active' && !t.completed);

    const matchPriority = filters.priority === 'all' || t.priority === filters.priority;

    const matchSearch = t.taskName.toLowerCase().includes(filters.search.toLowerCase());

    return matchStatus && matchPriority && matchSearch;
  });

  return (
    <div className="max-w-2xl mx-auto p-6 bg-gray-100 min-h-screen relative">
      <h1 className="text-2xl font-bold mb-6 text-center">📝 Task Manager</h1>

      <TaskForm
        onAdd={handleAdd}
        onUpdate={handleUpdate}
        editingTask={editingTask}
        existingTasks={tasks.map((t) => t.taskName.toLowerCase())}
      />

      <FilterControls
        status={filters.status}
        priority={filters.priority}
        search={filters.search}
        onStatusChange={(status) => setFilters({ ...filters, status })}
        onPriorityChange={(priority) => setFilters({ ...filters, priority })}
        onSearchChange={(search) => setFilters({ ...filters, search })}
      />

      {loading && (
        <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <CircularProgress color="primary" />
        </div>
      )}

      <div>
        {filteredTasks.map((task) => (
          <TaskItem
            key={task.id}
            id={task.id}
            title={task.taskName}
            completed={task.completed}
            priority={task.priority}
            onToggle={handleToggle}
            onDelete={() => confirmDelete(task)}
            onEdit={(id) => setEditingTask(tasks.find((t) => t.id === id) || null)}
          />
        ))}
      </div>

      <Dialog open={openConfirm} onClose={() => setOpenConfirm(false)}>
        <DialogTitle>Xác nhận</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Bạn có chắc chắn muốn xóa công việc <strong>{taskToDelete?.taskName}</strong> không?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenConfirm(false)}>Hủy</Button>
          <Button onClick={handleDeleteConfirmed} color="error" variant="contained">
            Xóa
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default App;
