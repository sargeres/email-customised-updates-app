import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Navbar } from '../components/Navbar';

interface Interest {
  id: string;
  topic: string;
  subtopic?: string;
  keywords: string[];
  isActive: boolean;
}

const Interests = () => {
  const [interests, setInterests] = useState<Interest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingInterest, setEditingInterest] = useState<Interest | null>(null);
  const [formData, setFormData] = useState({
    topic: '',
    subtopic: '',
    keywords: [] as string[],
  });
  const [keywordInput, setKeywordInput] = useState('');

  useEffect(() => {
    fetchInterests();
  }, []);

  const fetchInterests = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/interests');
      setInterests(response.data.interests);
    } catch (error) {
      toast.error('Failed to load interests');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (interest?: Interest) => {
    if (interest) {
      setEditingInterest(interest);
      setFormData({
        topic: interest.topic,
        subtopic: interest.subtopic || '',
        keywords: interest.keywords,
      });
    } else {
      setEditingInterest(null);
      setFormData({
        topic: '',
        subtopic: '',
        keywords: [],
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingInterest(null);
    setFormData({ topic: '', subtopic: '', keywords: [] });
    setKeywordInput('');
  };

  const handleAddKeyword = () => {
    if (keywordInput.trim() && !formData.keywords.includes(keywordInput.trim())) {
      setFormData({
        ...formData,
        keywords: [...formData.keywords, keywordInput.trim()],
      });
      setKeywordInput('');
    }
  };

  const handleRemoveKeyword = (keyword: string) => {
    setFormData({
      ...formData,
      keywords: formData.keywords.filter((k) => k !== keyword),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.topic || formData.keywords.length === 0) {
      toast.error('Topic and at least one keyword are required');
      return;
    }

    try {
      if (editingInterest) {
        await axios.put(`/api/interests/${editingInterest.id}`, formData);
        toast.success('Interest updated successfully');
      } else {
        await axios.post('/api/interests', formData);
        toast.success('Interest added successfully');
      }
      fetchInterests();
      handleCloseModal();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to save interest');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this interest?')) {
      return;
    }

    try {
      await axios.delete(`/api/interests/${id}`);
      toast.success('Interest deleted successfully');
      fetchInterests();
    } catch (error) {
      toast.error('Failed to delete interest');
    }
  };

  const handleToggleActive = async (interest: Interest) => {
    try {
      await axios.put(`/api/interests/${interest.id}`, {
        isActive: !interest.isActive,
      });
      toast.success(interest.isActive ? 'Interest disabled' : 'Interest enabled');
      fetchInterests();
    } catch (error) {
      toast.error('Failed to update interest');
    }
  };

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="page-header">
          <h1>🎯 My Interests</h1>
          <p>Manage your interests to customize your weekly email updates</p>
        </div>

        <div className="card">
          <button
            className="btn btn-primary"
            onClick={() => handleOpenModal()}
            style={{ marginBottom: '20px' }}
          >
            + Add New Interest
          </button>

          {loading ? (
            <div className="loading">
              <p>Loading interests...</p>
            </div>
          ) : interests.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🎯</div>
              <h3>No interests yet</h3>
              <p>Add your first interest to start receiving personalized updates!</p>
            </div>
          ) : (
            <div className="interest-list">
              {interests.map((interest) => (
                <div
                  key={interest.id}
                  className="interest-item"
                  style={{ opacity: interest.isActive ? 1 : 0.5 }}
                >
                  <div className="interest-content">
                    <h3>
                      {interest.topic}
                      {interest.subtopic && ` - ${interest.subtopic}`}
                      {!interest.isActive && ' (Disabled)'}
                    </h3>
                    <div className="interest-keywords">
                      {interest.keywords.map((keyword, idx) => (
                        <span key={idx} className="keyword-tag">
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="interest-actions">
                    <button
                      className="icon-btn"
                      onClick={() => handleToggleActive(interest)}
                      title={interest.isActive ? 'Disable' : 'Enable'}
                    >
                      {interest.isActive ? '✓' : '○'}
                    </button>
                    <button
                      className="icon-btn"
                      onClick={() => handleOpenModal(interest)}
                      title="Edit"
                    >
                      ✏️
                    </button>
                    <button
                      className="icon-btn"
                      onClick={() => handleDelete(interest.id)}
                      title="Delete"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {showModal && (
          <div className="modal-overlay" onClick={handleCloseModal}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{editingInterest ? 'Edit Interest' : 'Add New Interest'}</h2>
                <button className="close-btn" onClick={handleCloseModal}>
                  ×
                </button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="topic">Main Topic *</label>
                  <input
                    id="topic"
                    type="text"
                    value={formData.topic}
                    onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                    placeholder="e.g., AI, 3D Rendering, Machine Learning"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="subtopic">Subtopic (optional)</label>
                  <input
                    id="subtopic"
                    type="text"
                    value={formData.subtopic}
                    onChange={(e) => setFormData({ ...formData, subtopic: e.target.value })}
                    placeholder="e.g., Neural Networks, Ray Tracing"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="keywords">Keywords *</label>
                  <div className="keyword-input-container">
                    <input
                      id="keywords"
                      type="text"
                      value={keywordInput}
                      onChange={(e) => setKeywordInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddKeyword())}
                      placeholder="Add a keyword and press Enter"
                    />
                    <button type="button" onClick={handleAddKeyword} className="btn btn-secondary">
                      Add
                    </button>
                  </div>
                  <div className="interest-keywords" style={{ marginTop: '10px' }}>
                    {formData.keywords.map((keyword, idx) => (
                      <span key={idx} className="keyword-tag" style={{ cursor: 'pointer' }}>
                        {keyword}{' '}
                        <span onClick={() => handleRemoveKeyword(keyword)}>×</span>
                      </span>
                    ))}
                  </div>
                </div>
                <button type="submit" className="btn btn-primary">
                  {editingInterest ? 'Update Interest' : 'Add Interest'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Interests;
