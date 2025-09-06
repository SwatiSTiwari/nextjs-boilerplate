// In-memory database simulation
// Replace this with your preferred database solution

import { User, Post } from '@/types';

// Mock data storage
let users: User[] = [
  {
    id: '1',
    email: 'demo@example.com',
    name: 'Demo User',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
];

let posts: Post[] = [
  {
    id: '1',
    title: 'Welcome to the Blog',
    content: 'This is your first blog post. You can edit or delete it.',
    excerpt: 'Welcome post for the blog',
    author_id: '1',
    published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
];

// Simple password storage (in production, use proper hashing)
const passwords: Record<string, string> = {
  'demo@example.com': 'password123'
};

export const db = {
  // User operations
  users: {
    findByEmail: (email: string): User | undefined => {
      return users.find(user => user.email === email);
    },
    
    findById: (id: string): User | undefined => {
      return users.find(user => user.id === id);
    },
    
    create: (userData: Omit<User, 'id' | 'created_at' | 'updated_at'>): User => {
      const user: User = {
        ...userData,
        id: Date.now().toString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      users.push(user);
      return user;
    },
    
    update: (id: string, updates: Partial<User>): User | null => {
      const index = users.findIndex(user => user.id === id);
      if (index === -1) return null;
      
      users[index] = {
        ...users[index],
        ...updates,
        updated_at: new Date().toISOString(),
      };
      return users[index];
    }
  },

  // Post operations
  posts: {
    findAll: (options?: { published?: boolean; limit?: number; offset?: number }): Post[] => {
      let filteredPosts = [...posts];
      
      if (options?.published !== undefined) {
        filteredPosts = filteredPosts.filter(post => post.published === options.published);
      }
      
      // Add author information
      filteredPosts = filteredPosts.map(post => ({
        ...post,
        author: users.find(user => user.id === post.author_id)
      }));
      
      if (options?.offset) {
        filteredPosts = filteredPosts.slice(options.offset);
      }
      
      if (options?.limit) {
        filteredPosts = filteredPosts.slice(0, options.limit);
      }
      
      return filteredPosts.sort((a, b) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    },
    
    findById: (id: string): Post | undefined => {
      const post = posts.find(post => post.id === id);
      if (post) {
        return {
          ...post,
          author: users.find(user => user.id === post.author_id)
        };
      }
      return undefined;
    },
    
    create: (postData: Omit<Post, 'id' | 'created_at' | 'updated_at'>): Post => {
      const post: Post = {
        ...postData,
        id: Date.now().toString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      posts.push(post);
      return post;
    },
    
    update: (id: string, updates: Partial<Post>): Post | null => {
      const index = posts.findIndex(post => post.id === id);
      if (index === -1) return null;
      
      posts[index] = {
        ...posts[index],
        ...updates,
        updated_at: new Date().toISOString(),
      };
      return posts[index];
    },
    
    delete: (id: string): boolean => {
      const index = posts.findIndex(post => post.id === id);
      if (index === -1) return false;
      
      posts.splice(index, 1);
      return true;
    }
  },

  // Password operations (use proper hashing in production)
  passwords: {
    verify: (email: string, password: string): boolean => {
      return passwords[email] === password;
    },
    
    set: (email: string, password: string): void => {
      passwords[email] = password;
    }
  }
};