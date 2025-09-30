import React, { createContext, useState, ReactNode } from "react";

type Task = {
  id: number;
  title: string;
  description: string;
  dueDate: Date;
  priority: string;
  status: "New" | "In Progress" | "Done";
};

type TaskContextType = {
  tasks: Task[];
  addTask: (task: Task) => void;
};

export const TaskContext = createContext<TaskContextType>({
  tasks: [],
  addTask: () => {},
});

export const TaskProvider = ({ children }: { children: ReactNode }) => {
  const [tasks, setTasks] = useState<Task[]>([]);

  const addTask = (task: Task) => {
    setTasks((prev) => [...prev, task]);
  };

  return (
    <TaskContext.Provider value={{ tasks, addTask }}>
      {children}
    </TaskContext.Provider>
  );
};
