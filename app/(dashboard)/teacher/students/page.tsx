"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { CLASS_OPTIONS } from "@/lib/classLevels";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { useForm } from "react-hook-form";

interface Student {
  id: string;
  email: string;
  isEmailVerified: boolean;
  createdAt: string;
  profile: {
    id: string;
    fullName: string;
    className: string;
    additionalInfo: any;
    createdAt: string;
    updatedAt: string;
  };
  createdByTeacher: {
    id: string;
    email: string;
  };
}

interface CreateStudentForm {
  email: string;
  fullName: string;
  className: string;
}

export default function StudentsPage() {
  const { addToast } = useToast();
  const [students, setStudents] = useState<Student[]>([]);
  const [availableClasses, setAvailableClasses] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [selectedClass, setSelectedClass] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateStudentForm>();

  const fetchStudents = async (className?: string, page = 1) => {
    try {
      const params = new URLSearchParams();
      if (className) params.append("className", className);
      params.append("page", page.toString());
      params.append("limit", "10");

      const response = await fetch(`/api/teacher/students?${params}`);
      const result = await response.json();

      if (response.ok) {
        setStudents(result.data.students);
        setAvailableClasses(result.data.availableClasses);
        setTotalPages(result.data.pagination.totalPages);
        setCurrentPage(result.data.pagination.page);
      } else {
        addToast(result.error || "Failed to fetch students", "error");
      }
    } catch (error) {
      console.error("Fetch students error:", error);
      addToast("An error occurred while fetching students", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const removeStudnet = async (studentId: string) => {
    try {
      const response = await fetch(`/api/teacher/students?studentId=${studentId}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (response.ok) {
        addToast("Student removed successfully!", "success");
        fetchStudents(selectedClass, currentPage);
      } else {
        addToast(result.error || "Failed to remove student", "error");
      }
    } catch (error) {
      console.error("Remove student error:", error);
      addToast("An error occurred while removing student", "error");
    }
  };

  useEffect(() => {
    fetchStudents(selectedClass, currentPage);
  }, [selectedClass, currentPage]);

  const handleCreateStudent = async (data: CreateStudentForm) => {
    setIsCreating(true);

    try {
      const response = await fetch("/api/teacher/students", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok) {
        addToast("Student created successfully!", "success");
        setIsCreateModalOpen(false);
        reset();
        fetchStudents(selectedClass, currentPage);
      } else {
        addToast(result.error || "Failed to create student", "error");
      }
    } catch (error) {
      console.error("Create student error:", error);
      addToast("An error occurred while creating student", "error");
    } finally {
      setIsCreating(false);
    }
  };

  const handleClassFilter = (className: string) => {
    setSelectedClass(className);
    setCurrentPage(1);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Students</h1>
        <Button
          onClick={() => router.push("/teacher/students/new")}
          data-testid="add-student-button"
        >
          Add Student
        </Button>
      </div>

      {/* Filters */}
      <div className="flex space-x-4">
        <Select
          label="Filter by Class"
          value={selectedClass}
          onChange={(e) => handleClassFilter(e.target.value)}
          options={[{ value: "", label: "All Classes" }, ...CLASS_OPTIONS]}
        />
      </div>

      {/* Students Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {students.length === 0 ? (
            <li className="px-6 py-4 text-center text-gray-500">
              No students found
            </li>
          ) : (
            students.map((student) => (
              <li key={student.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          {student.profile.fullName}
                        </p>
                        <p className="text-sm text-gray-500">{student.email}</p>
                      </div>
                      <div className="ml-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {student.profile.className}
                        </span>
                      </div>
                      <div className="ml-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            student.isEmailVerified
                              ? "bg-green-100 text-green-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {student.isEmailVerified ? "Verified" : "Pending"}
                        </span>
                      </div>
                      <div className="ml-4">
                        <Button
                          variant="outline"
                          onClick={() => removeStudnet(student.id)}
                        >
                          Remove Student
                        </Button>
                      </div>
                    </div>
                    <div className="mt-2 text-sm text-gray-500">
                      Created on {formatDate(student.createdAt)}
                    </div>
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <span className="text-sm text-gray-700">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      )}

      {/* Create Student Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Add New Student"
      >
        <form
          onSubmit={handleSubmit(handleCreateStudent)}
          className="space-y-4"
        >
          <Input
            label="Email"
            type="email"
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: "Invalid email address",
              },
            })}
            error={errors.email?.message}
          />

          <Input
            label="Full Name"
            type="text"
            {...register("fullName", {
              required: "Full name is required",
            })}
            error={errors.fullName?.message}
          />

          <Select
            label="Class"
            {...register("className", {
              required: "Class is required",
            })}
            options={CLASS_OPTIONS}
            id="create-student-class-select"
          />

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCreateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={isCreating} disabled={isCreating}>
              Create Student
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
