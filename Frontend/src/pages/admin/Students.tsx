import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getStudents,
  suspendStudent,
  activateStudent,
} from "../../api/students";
import { useToast } from "../../context/ToastContext";
import Badge from "../../components/Badge";
import Spinner from "../../components/Spinner";
import Modal from "../../components/Modal";
import TableWrapper from "../../components/TableWrapper";
import { Eye, UserX, UserCheck } from "lucide-react";

const Students = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionStudent, setActionStudent] = useState(null);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const response = await getStudents();
      setStudents(response.data);
    } catch (error) {
      showToast("Failed to fetch students", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleStatusChange = async () => {
    try {
      if (actionStudent.status === "active") {
        await suspendStudent(actionStudent.id);
        showToast("Student suspended", "success");
      } else {
        await activateStudent(actionStudent.id);
        showToast("Student activated", "success");
      }
      fetchStudents();
    } catch (error) {
      showToast("Action failed", "error");
    } finally {
      setActionStudent(null);
    }
  };

  return (
    <div>
      <div className="card">
        {loading ? (
          <Spinner />
        ) : (
          <TableWrapper>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Roll No</th>
                  <th>Department</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id}>
                    <td style={{ fontWeight: 500 }}>{student.name}</td>
                    <td>{student.roll_no}</td>
                    <td>{student.department}</td>
                    <td>{student.email}</td>
                    <td>
                      <Badge
                        text={student.status}
                        type={
                          student.status === "active" ? "success" : "danger"
                        }
                      />
                    </td>
                    <td className="actions-cell">
                      <button
                        className="btn btn-default"
                        onClick={() =>
                          navigate(`/admin/students/${student.id}`)
                        }
                        title="View Details"
                      >
                        <Eye size={16} />
                      </button>
                      {student.status === "active" ? (
                        <button
                          className="btn btn-danger"
                          onClick={() => setActionStudent(student)}
                          title="Suspend"
                        >
                          <UserX size={16} />
                        </button>
                      ) : (
                        <button
                          className="btn btn-success"
                          onClick={() => setActionStudent(student)}
                          title="Activate"
                        >
                          <UserCheck size={16} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {students.length === 0 && (
                  <tr>
                    <td colSpan={6} className="empty-state">
                      No students found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </TableWrapper>
        )}
      </div>

      {actionStudent && (
        <Modal
          title={
            actionStudent.status === "active"
              ? "Suspend Student"
              : "Activate Student"
          }
          message={`Are you sure you want to ${actionStudent.status === "active" ? "suspend" : "activate"} ${actionStudent.name}?`}
          onConfirm={handleStatusChange}
          onCancel={() => setActionStudent(null)}
          confirmText={
            actionStudent.status === "active" ? "Suspend" : "Activate"
          }
          confirmType={actionStudent.status === "active" ? "danger" : "success"}
        />
      )}
    </div>
  );
};

export default Students;
