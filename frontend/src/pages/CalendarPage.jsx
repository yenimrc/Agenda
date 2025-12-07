import React from 'react';
import Navbar from '../components/Navbar';
import CalendarView from '../components/CalendarView';

const CalendarPage = () => {
  return (
    <div className="page-container">
      <Navbar />
      <main className="main-content">
        <CalendarView />
      </main>
    </div>
  );
};

export default CalendarPage;