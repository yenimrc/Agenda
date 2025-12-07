import React from 'react';
import Navbar from '../components/Navbar';
import TaskList from '../components/TaskList';

const Tasks = () => {
  return (
    <div className="page-container">
      <Navbar />
      <main className="main-content">
        <TaskList />
      </main>
    </div>
  );
};

export default Tasks;
