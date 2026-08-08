import React from 'react';
import { useAuth } from '../../context/AuthContext';
import Badge from '../../components/Badge';
import { User, Mail, Phone, BookOpen, GraduationCap } from 'lucide-react';

const Profile = () => {
  const { currentUser } = useAuth();

  const profileItems = [
    { label: 'Full Name', value: currentUser?.name, icon: User },
    { label: 'Roll Number', value: currentUser?.roll_no, icon: GraduationCap },
    { label: 'Email Address', value: currentUser?.email, icon: Mail },
    { label: 'Phone Number', value: currentUser?.phone, icon: Phone },
    { label: 'Department', value: currentUser?.department, icon: BookOpen },
  ];

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="card">
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ 
            width: '100px', 
            height: '100px', 
            background: '#2980b9', 
            color: 'white', 
            borderRadius: '50%', 
            margin: '0 auto 1rem', 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            fontSize: '2.5rem',
            fontWeight: 'bold'
          }}>
            {currentUser?.name?.charAt(0)}
          </div>
          <h2>{currentUser?.name}</h2>
          <div style={{ marginTop: '0.5rem' }}>
            <Badge 
              text={currentUser?.status === 'active' ? 'Account Active' : 'Account Suspended'} 
              type={currentUser?.status === 'active' ? 'success' : 'danger'} 
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {profileItems.map((item) => (
            <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem', background: '#f8f9fa', borderRadius: '8px' }}>
              <div style={{ color: '#2980b9' }}>
                <item.icon size={20} />
              </div>
              <div style={{ flexGrow: 1 }}>
                <div style={{ fontSize: '12px', color: '#666', fontWeight: 500 }}>{item.label}</div>
                <div style={{ fontSize: '15px', fontWeight: 600 }}>{item.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Profile;
