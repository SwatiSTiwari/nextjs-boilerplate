import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';
import { CreatePostRequest } from '@/types';
import { auth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const published = searchParams.get('published');

    const options: any = {
      limit,
      offset: (page - 1) * limit,
    };

    if (published !== null) {
      options.published = published === 'true';
    }

    const posts = db.posts.findAll(options);
    const total = db.posts.findAll().length;

    return NextResponse.json({
      success: true,
      data: {
        posts,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const user = await auth.getCurrentUser(token);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    const { title, content, excerpt, published = false }: CreatePostRequest =
      await request.json();

    if (!title || !content) {
      return NextResponse.json(
        { success: false, error: 'Title and content are required' },
        { status: 400 }
      );
    }

    const post = db.posts.create({
      title,
      content,
      excerpt,
      published,
      author_id: user.id,
    });

    return NextResponse.json({
      success: true,
      data: post,
      message: 'Post created successfully',
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}