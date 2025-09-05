import React from 'react';
import Skeleton, { SkeletonProps } from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

export const SkeletonWrapper: React.FC<SkeletonProps> = (props) => {
  return <Skeleton {...props} baseColor='#398aef1a'/>;
};