import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Volume2, VolumeX, X } from 'lucide-react-native';
import type { GameMovie } from '@/models/game.model';

interface TrailerVideoPlayerProps {
  movie: GameMovie;
  onClose: () => void;
}

/**
 * Native Steam trailer player powered by expo-video.
 * Supports Steam's HLS (.m3u8) adaptive streams and MP4 fallbacks out of the box.
 */
export function TrailerVideoPlayer({ movie, onClose }: TrailerVideoPlayerProps) {
  const [muted, setMuted] = useState(false);

  const player = useVideoPlayer(movie.streamUrl, (videoPlayer) => {
    videoPlayer.loop = false;
    videoPlayer.muted = false;
    videoPlayer.play();
  });

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    player.muted = next;
  };

  return (
    <View className="overflow-hidden rounded-3xl border border-white/15 bg-black">
      <View className="flex-row items-center justify-between bg-surface/95 px-4 py-2.5">
        <View className="mr-3 flex-1">
          <Text className="text-[10px] font-bold uppercase tracking-wider text-accent-bright">
            Trailer Oficial Steam • {movie.format.toUpperCase()}
          </Text>
          <Text numberOfLines={1} className="mt-0.5 text-xs font-bold text-white">
            {movie.name}
          </Text>
        </View>

        <View className="flex-row items-center gap-2">
          <Pressable
            onPress={handleToggleMute}
            className="h-8 w-8 items-center justify-center rounded-full bg-white/10"
          >
            {muted ? <VolumeX size={15} color="#fff" /> : <Volume2 size={15} color="#fff" />}
          </Pressable>
          <Pressable
            onPress={onClose}
            className="h-8 w-8 items-center justify-center rounded-full bg-white/10"
          >
            <X size={15} color="#fff" />
          </Pressable>
        </View>
      </View>

      <VideoView
        player={player}
        style={{ width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000' }}
        contentFit="contain"
        nativeControls
        fullscreenOptions={{ enable: true }}
        allowsPictureInPicture
      />
    </View>
  );
}
