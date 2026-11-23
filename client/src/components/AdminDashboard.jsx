
import { useEffect, useState } from 'react';
import API from '../api';

function AdminDashboard() {
  const [students, setStudents] = useState([]);
  const [products, setProducts] = useState([]);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('adminToken');

  const config = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };

  const fetchData = async () => {
    try {
      const [studentResponse, productResponse] = await Promise.all([
        API.get('/admin/students', config),
        API.get('/admin/products', config)
      ]);

      setStudents(
        Array.isArray(studentResponse.data)
          ? studentResponse.data
          : studentResponse.data.students || []
      );

      setProducts(
        Array.isArray(productResponse.data)
          ? productResponse.data
          : productResponse.data.products || []
      );

      setMessage('');
    } catch (error) {
      console.log('Admin data loading error:', error);
      setMessage('Unable to load admin data.');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteStudent = async (id) => {
    if (!window.confirm('Delete this student and all their products?')) {
      return;
    }

    try {
      await API.delete(`/admin/students/${id}`, config);
      setMessage('Student deleted successfully.');
      fetchData();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to delete student.');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      await API.delete(`/admin/products/${id}`, config);
      setMessage('Product deleted successfully.');
      fetchData();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to delete product.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    window.location.reload();
  };

  return (
    <div className="dashboard-container">
      <h1>Admin Dashboard</h1>

      <button onClick={handleLogout}>Admin Logout</button>

      <p>{message}</p>

      <h2>Manage Students ({students.length})</h2>

      {students.length === 0 ? (
        <p>No students found.</p>
      ) : (
        students.map((student) => (
          <div className="product-card" key={student._id}>
            <h3>{student.name}</h3>
            <p>USN: {student.usn}</p>
            <p>Email: {student.email}</p>
            <button onClick={() => handleDeleteStudent(student._id)}>
              Delete Student
            </button>
          </div>
        ))
      )}

      <h2>Manage Products ({products.length})</h2>

      {products.length === 0 ? (
        <p>No products found.</p>
      ) : (
        products.map((product) => (
          <div className="product-card" key={product._id}>
            <h3>{product.productName}</h3>
            <p>Category: {product.category}</p>
            <p>Price: ₹{product.price}</p>
            <p>Status: {product.status}</p>
            <button onClick={() => handleDeleteProduct(product._id)}>
              Delete Product
            </button>
          </div>
        ))
      )}
    </div>
  );
}

export default AdminDashboard;
