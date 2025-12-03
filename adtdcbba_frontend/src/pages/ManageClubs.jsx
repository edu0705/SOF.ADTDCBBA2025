import React, { useState, useEffect } from 'react';
import clubService from '../services/clubService';
import { FaShieldAlt, FaSearch, FaMapMarkerAlt, FaUserTie, FaCalendarAlt } from 'react-icons/fa';

const ManageClubs = () => {
  const [clubs, setClubs] = useState([]);
  const [filteredClubs, setFilteredClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchClubs = async () => {
      try {
        // El servicio ya devuelve el Array [ ... ], no el objeto axios
        const data = await clubService.getClubs();
        const safeData = Array.isArray(data) ? data : [];
        setClubs(safeData);
        setFilteredClubs(safeData);
      } catch (error) {
        console.error("Error cargando clubes:", error);
        setClubs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchClubs();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      setFilteredClubs(clubs.filter(c => 
        (c.name && c.name.toLowerCase().includes(term)) ||
        (c.president_name && c.president_name.toLowerCase().includes(term))
      ));
    } else {
      setFilteredClubs(clubs);
    }
  }, [searchTerm, clubs]);

  if (loading) return <div className="text-center p-10">Cargando...</div>;

  return (
    <div className="container-fluid py-4 fade-in">
      <div className="d-flex align-items-center mb-4">
        <div>
            <h2 className="fw-bold text-primary mb-0">Clubes Afiliados</h2>
            <p className="text-muted small mb-0">Directorio de clubes.</p>
        </div>
      </div>
      
      {/* Buscador */}
      <div className="card-modern border-0 shadow-sm p-3 mb-4 bg-white">
        <div className="input-group">
            <span className="input-group-text bg-light border-end-0"><FaSearch className="text-muted"/></span>
            <input type="text" className="form-control border-start-0 bg-light shadow-none" placeholder="Buscar..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}/>
        </div>
      </div>

      <div className="row g-4">
        {filteredClubs.map(club => (
            <div key={club.id} className="col-md-6 col-xl-4">
                <div className="card-modern h-100 border-0 shadow-hover p-4">
                    <div className="d-flex align-items-start mb-3">
                        <div className="bg-light rounded-circle p-3 me-3 text-primary"><FaShieldAlt size={28}/></div>
                        <div><h5 className="fw-bold text-dark mb-1">{club.name}</h5></div>
                    </div>
                    <div className="text-muted small">
                        <div className="mb-2"><FaUserTie className="me-2"/> {club.president_name || 'S/N'}</div>
                        <div><FaMapMarkerAlt className="me-2"/> {club.address || 'S/N'}</div>
                    </div>
                </div>
            </div>
        ))}
      </div>
    </div>
  );
};

export default ManageClubs;