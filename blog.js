// Blog State
let posts = [];
let editingPostId = null;

// DOM Elements
const newPostBtn = document.getElementById('newPostBtn');
const postFormContainer = document.getElementById('postFormContainer');
const closeFormBtn = document.getElementById('closeFormBtn');
const cancelBtn = document.getElementById('cancelBtn');
const blogPostForm = document.getElementById('blogPostForm');
const postsGrid = document.getElementById('postsGrid');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');

// Initialize
function init() {
    loadPostsFromStorage();
    renderPosts();
    attachEventListeners();
}

// Event Listeners
function attachEventListeners() {
    newPostBtn.addEventListener('click', openNewPostForm);
    closeFormBtn.addEventListener('click', closeForm);
    cancelBtn.addEventListener('click', closeForm);
    blogPostForm.addEventListener('submit', handleFormSubmit);
    searchInput.addEventListener('input', handleSearch);
    categoryFilter.addEventListener('change', handleCategoryFilter);
    
    // Close form when clicking outside
    postFormContainer.addEventListener('click', (e) => {
        if (e.target === postFormContainer) {
            closeForm();
        }
    });
}

// Open New Post Form
function openNewPostForm() {
    editingPostId = null;
    formTitle.textContent = 'Create New Post';
    submitBtn.textContent = 'Publish Post';
    blogPostForm.reset();
    document.getElementById('postId').value = '';
    postFormContainer.classList.add('active');
}

// Open Edit Post Form
function openEditPostForm(postId) {
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    editingPostId = postId;
    formTitle.textContent = 'Edit Post';
    submitBtn.textContent = 'Update Post';
    
    document.getElementById('postId').value = post.id;
    document.getElementById('postTitle').value = post.title;
    document.getElementById('postAuthor').value = post.author;
    document.getElementById('postCategory').value = post.category;
    document.getElementById('postContent').value = post.content;
    
    postFormContainer.classList.add('active');
}

// Close Form
function closeForm() {
    postFormContainer.classList.remove('active');
    blogPostForm.reset();
    editingPostId = null;
}

// Handle Form Submit
function handleFormSubmit(e) {
    e.preventDefault();
    
    const title = document.getElementById('postTitle').value.trim();
    const author = document.getElementById('postAuthor').value.trim();
    const category = document.getElementById('postCategory').value;
    const content = document.getElementById('postContent').value.trim();
    
    if (!title || !author || !category || !content) {
        alert('Please fill in all fields');
        return;
    }
    
    if (editingPostId) {
        // Update existing post
        updatePost(editingPostId, { title, author, category, content });
    } else {
        // Create new post
        createPost({ title, author, category, content });
    }
    
    closeForm();
    renderPosts();
    savePostsToStorage();
}

// Create Post
function createPost(postData) {
    const newPost = {
        id: generateId(),
        ...postData,
        date: new Date().toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        }),
        timestamp: new Date().getTime()
    };
    
    posts.unshift(newPost);
}

// Update Post
function updatePost(postId, postData) {
    const postIndex = posts.findIndex(p => p.id === postId);
    if (postIndex !== -1) {
        posts[postIndex] = {
            ...posts[postIndex],
            ...postData,
            date: new Date().toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
            })
        };
    }
}

// Delete Post
function deletePost(postId) {
    if (confirm('Are you sure you want to delete this post?')) {
        posts = posts.filter(p => p.id !== postId);
        renderPosts();
        savePostsToStorage();
    }
}

// Render Posts
function renderPosts(postsToRender = posts) {
    if (postsToRender.length === 0) {
        postsGrid.innerHTML = '';
        emptyState.classList.add('active');
        return;
    }
    
    emptyState.classList.remove('active');
    
    postsGrid.innerHTML = postsToRender.map(post => `
        <article class="post-card">
            <div class="post-header">
                <span class="post-category">${post.category}</span>
                <h3 class="post-title">${escapeHtml(post.title)}</h3>
                <div class="post-meta">
                    <span>👤 ${escapeHtml(post.author)}</span>
                    <span>📅 ${post.date}</span>
                </div>
            </div>
            <div class="post-body">
                <p class="post-content">${escapeHtml(post.content)}</p>
            </div>
            <div class="post-footer">
                <button class="btn-edit" onclick="openEditPostForm('${post.id}')">✏️ Edit</button>
                <button class="btn-delete" onclick="deletePost('${post.id}')">🗑️ Delete</button>
            </div>
        </article>
    `).join('');
}

// Handle Search
function handleSearch() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;
    
    let filteredPosts = posts;
    
    // Filter by category
    if (selectedCategory !== 'all') {
        filteredPosts = filteredPosts.filter(post => post.category === selectedCategory);
    }
    
    // Filter by search term
    if (searchTerm) {
        filteredPosts = filteredPosts.filter(post => 
            post.title.toLowerCase().includes(searchTerm) ||
            post.content.toLowerCase().includes(searchTerm) ||
            post.author.toLowerCase().includes(searchTerm)
        );
    }
    
    renderPosts(filteredPosts);
}

// Handle Category Filter
function handleCategoryFilter() {
    handleSearch();
}

// Generate Unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Local Storage Functions
function savePostsToStorage() {
    localStorage.setItem('blogPosts', JSON.stringify(posts));
}

function loadPostsFromStorage() {
    const storedPosts = localStorage.getItem('blogPosts');
    if (storedPosts) {
        posts = JSON.parse(storedPosts);
    } else {
        // Add sample posts for demonstration
        posts = [
            {
                id: generateId(),
                title: 'Welcome to My Blog Platform',
                author: 'Praise Adesina',
                category: 'Technology',
                content: 'This is a simple yet powerful blog platform where you can create, edit, and delete posts. Use the "+ New Post" button to create your first post. You can search posts by title, content, or author, and filter by category. Happy blogging!',
                date: new Date().toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric' 
                }),
                timestamp: new Date().getTime()
            },
            {
                id: generateId(),
                title: 'Getting Started with Web Development',
                author: 'Praise Adesina',
                category: 'Education',
                content: 'Web development is an exciting field that combines creativity with technical skills. Start with HTML, CSS, and JavaScript - the fundamental building blocks of the web. Practice consistently, build projects, and never stop learning. The journey of a thousand miles begins with a single step!',
                date: new Date().toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric' 
                }),
                timestamp: new Date().getTime() - 86400000
            }
        ];
        savePostsToStorage();
    }
}

// Initialize the blog when page loads
init();

// Make functions globally accessible for onclick handlers
window.openEditPostForm = openEditPostForm;
window.deletePost = deletePost;
