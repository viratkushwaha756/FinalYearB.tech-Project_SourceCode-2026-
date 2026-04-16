import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Blog.css';

const Blog = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // This would fetch from an API endpoint when blog functionality is implemented
    // For now, showing placeholder
    setLoading(false);
  }, []);

  if (loading) {
    return <div className="text-center">Loading...</div>;
  }

  return (
    <div className="blog-page">
      <div className="page-title">
        <div className="container">
          <h1>Blog</h1>
        </div>
      </div>
      <div className="container mt-4">
        {posts.length === 0 ? (
          <div className="text-center">
            <p>No blog posts available yet. Check back soon!</p>
          </div>
        ) : (
          <div className="row">
            {posts.map((post) => (
              <div key={post._id} className="col-md-4 mb-4">
                <div className="blog-card">
                  <img src={post.image} alt={post.title} />
                  <div className="blog-content">
                    <h3>{post.title}</h3>
                    <p>{post.excerpt}</p>
                    <a href={`/blog/${post.slug}`} className="read-more">Read More</a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Blog;


