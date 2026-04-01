import { redirect } from 'next/navigation';

import { getAuth } from '@/core/auth';
import { getVideo } from '@/shared/services/video';
import { GeneratedVideo } from '@/shared/components/video/video-card';
import VideoGenerator from '@/shared/components/video/video-generator';
import { headers } from 'next/headers';

interface PageProps {
  searchParams: Promise<{
    id?: string;
    type?: string;
  }>;
}

export default async function TextToVideoPage({ searchParams }: PageProps) {
  const auth = await getAuth();
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    redirect('/auth/signin?callbackUrl=/video');
  }

  const params = await searchParams;
  let initialVideo: GeneratedVideo | null = null;
  const isNewGeneration = params.type === 'new';

  if (params.id) {
    try {
      const result = await getVideo(params.id);

      if (result.success && result.data) {
        if (result.data.userId === session.user.id) {
          initialVideo = {
            id: result.data.id,
            prompt: result.data.prompt,
            model: result.data.model,
            parameters: result.data.parameters || {},
            videoUrl: result.data.videoUrl || result.data.originalVideoUrl || undefined,
            thumbnailUrl: result.data.firstFrameImageUrl || undefined,
            startImageUrl: result.data.startImageUrl || undefined,
            status: result.data.status as any,
            createdAt: result.data.createdAt ? new Date(result.data.createdAt) : new Date(),
          };
        }
      }
    } catch (error) {
      console.error('Error loading video details:', error);
    }
  }

  return (
    <div className="container mx-auto px-4">
      <VideoGenerator
        initialVideo={initialVideo}
        isNewGeneration={isNewGeneration}
      />
    </div>
  );
}
