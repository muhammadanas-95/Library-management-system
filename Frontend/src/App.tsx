import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { ProtectedRoute, AdminRoute, StudentRoute } from "./guards/Routes";

import AdminLayout from "./layouts/AdminLayout";
import StudentLayout from "./layouts/StudentLayout";

import Login from "./pages/Login";
import Register from "./pages/Register";

import AdminDashboard from "./pages/admin/Dashboard";
import ManageBooks from "./pages/admin/Books";
import AddBook from "./pages/admin/AddBook";
import EditBook from "./pages/admin/EditBook";
import ManageStudents from "./pages/admin/Students";
import StudentDetail from "./pages/admin/StudentDetail";
import IssueBook from "./pages/admin/IssueBook";
import IssuedBooks from "./pages/admin/IssuedBooks";
import ManageFines from "./pages/admin/Fines";

import StudentDashboard from "./pages/student/Dashboard";
import BrowseBooks from "./pages/student/BrowseBooks";
import MyBooks from "./pages/student/MyBooks";
import MyFines from "./pages/student/MyFines";
import Profile from "./pages/student/Profile";

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/admin" element={<ProtectedRoute />}>
              <Route element={<AdminRoute />}>
                <Route element={<AdminLayout />}>
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="books" element={<ManageBooks />} />
                  <Route path="books/add" element={<AddBook />} />
                  <Route path="books/edit/:id" element={<EditBook />} />
                  <Route path="students" element={<ManageStudents />} />
                  <Route path="students/:id" element={<StudentDetail />} />
                  <Route path="issue" element={<IssueBook />} />
                  <Route path="issued" element={<IssuedBooks />} />
                  <Route path="fines" element={<ManageFines />} />
                </Route>
              </Route>
            </Route>

            <Route path="/student" element={<ProtectedRoute />}>
              <Route element={<StudentRoute />}>
                <Route element={<StudentLayout />}>
                  <Route path="dashboard" element={<StudentDashboard />} />
                  <Route path="books" element={<BrowseBooks />} />
                  <Route path="my-books" element={<MyBooks />} />
                  <Route path="fines" element={<MyFines />} />
                  <Route path="profile" element={<Profile />} />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
