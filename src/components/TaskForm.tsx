import {
    Button,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    TextField,
} from '@mui/material';
import React, { useState, useEffect, useRef } from 'react';

interface TaskFormProps {
    onAdd: (title: string, priority: 'low' | 'medium' | 'high') => void;
    onUpdate?: (id: number, title: string, priority: 'low' | 'medium' | 'high') => void;
    editingTask?: { id: number; taskName: string; priority: 'low' | 'medium' | 'high' } | null;
    existingTasks: string[];
}

const TaskForm: React.FC<TaskFormProps> = ({
    onAdd,
    onUpdate,
    editingTask,
    existingTasks,
}) => {
    const [title, setTitle] = useState('');
    const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
    const [error, setError] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (editingTask) {
            setTitle(editingTask.taskName);
            setPriority(editingTask.priority);
        }
    }, [editingTask]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!title.trim()) {
            setError('Công việc không được bỏ trống');
            inputRef.current?.focus();
            return;
        }

        if (
            existingTasks.includes(title.trim().toLowerCase()) &&
            (!editingTask || editingTask.taskName.toLowerCase() !== title.trim().toLowerCase())
        ) {
            setError('Công việc đã tồn tại');
            inputRef.current?.focus();
            return;
        }

        if (!priority) {
            setError('Vui lòng chọn mức độ ưu tiên');
            return;
        }

        if (editingTask && onUpdate) {
            onUpdate(editingTask.id, title.trim(), priority);
        } else {
            onAdd(title.trim(), priority);
        }

        setTitle('');
        setPriority('medium');
        setError('');
        inputRef.current?.focus();
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="flex gap-4 items-center bg-white p-4 rounded-2xl shadow-md"
        >
            <TextField
                label="Công việc mới"
                variant="outlined"
                size="small"
                value={title}
                inputRef={inputRef}
                onChange={(e) => setTitle(e.target.value)}
                className="flex-1"
                error={!!error}
                helperText={error}
            />
            <FormControl size="small" className="w-36">
                <InputLabel>Ưu tiên</InputLabel>
                <Select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
                    label="Ưu tiên"
                >
                    <MenuItem value="low">Thấp</MenuItem>
                    <MenuItem value="medium">Trung bình</MenuItem>
                    <MenuItem value="high">Cao</MenuItem>
                </Select>
            </FormControl>
            <Button type="submit" variant="contained" color="primary">
                {editingTask ? 'Cập nhật' : 'Thêm'}
            </Button>
        </form>
    );
};

export default TaskForm;
