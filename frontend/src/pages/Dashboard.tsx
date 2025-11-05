import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Navbar } from '../components/Navbar';

interface Article {
  id: string;
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
}

interface ContentGroup {
  interest: {
    topic: string;
    subtopic?: string;
  };
  articles: Article[];
}

const Dashboard = () => {
  const [content, setContent] = useState<ContentGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPreview();
  }, []);

  const fetchPreview = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/content/preview');
      setContent(response.data.content);
    } catch (error: any) {
      toast.error('Failed to load content preview');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="page-header">
          <h1>📊 Dashboard</h1>
          <p>Preview of your personalized content based on your interests</p>
        </div>

        {loading ? (
          <div className="loading">
            <p>Loading your personalized content...</p>
          </div>
        ) : content.length === 0 ? (
          <div className="card empty-state">
            <div className="empty-state-icon">🎯</div>
            <h3>No interests configured yet</h3>
            <p>Add your interests to start receiving personalized updates!</p>
            <Link to="/interests">
              <button className="btn btn-primary" style={{ marginTop: '20px', maxWidth: '200px' }}>
                Add Interests
              </button>
            </Link>
          </div>
        ) : (
          <div className="content-preview">
            {content.map((group, idx) => (
              <div key={idx} className="card content-group">
                <h2>
                  {group.interest.topic}
                  {group.interest.subtopic && ` - ${group.interest.subtopic}`}
                </h2>
                {group.articles.length === 0 ? (
                  <p style={{ color: '#6b7280' }}>No recent articles found for this interest.</p>
                ) : (
                  group.articles.map((article) => (
                    <div key={article.id} className="article-item">
                      <h3>{article.title}</h3>
                      <p>{article.description}</p>
                      <div className="article-meta">
                        Source: {article.source} | Published:{' '}
                        {new Date(article.publishedAt).toLocaleDateString()}
                      </div>
                      <a href={article.url} target="_blank" rel="noopener noreferrer">
                        Read More →
                      </a>
                    </div>
                  ))
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default Dashboard;
