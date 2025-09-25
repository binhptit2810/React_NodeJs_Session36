import axios from "axios";

const API_URL = "http://localhost:8080/tasks";

export const getTasks = async () => {
  const res = await axios.get(API_URL);
  return res.data;
};

export const addTask = async (task: { taskName: string; priority: string }) => {
  const res = await axios.post(API_URL, {
    ...task,
    completed: false,
  });
  return res.data;
};

export const updateTask = async (id: number, updates: any) => {
  const res = await axios.put(`${API_URL}/${id}`, updates);
  return res.data;
};

export const deleteTask = async (id: number) => {
  await axios.delete(`${API_URL}/${id}`);
};
