import {
  Button,
  ColorPicker,
  H1,
  H2,
  H4,
  H6,
  Image,
  Select,
  TextInput,
  useToast,
} from '@hd/ui-components';
import styles from './hotspot.module.scss';
import { useEffect, useState, useRef } from 'react';
import * as Yup from 'yup';
import { Field, Form, Formik } from 'formik';
import { Toast, ToastContainer } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useAuth } from '../../auth-scree/auth-provider/AuthProvider';
import { updateStepCoordinates } from '../../../store/demo-edit/actions';

import { saveBlurRegions, deleteBlur } from '../../../store/demo-edit/actions';
import { FetchDemoByStep } from '../../../store/demo/actions';
import FeatureGate from '../../featureGate/featureGate';

export interface HotspotProperties {
  style: 'Pointer' | 'Custom area' | 'Callout';
  text: string;
  backgroundColor: { r: number; g: number; b: number; a: number };
  textColor: { r: number; g: number; b: number; a: number };
  destinationStep: string;
  position: 'Top' | 'Left' | 'Right' | 'Bottom';
}

export interface HotspotProps {
  activeImg: string;
  stepID: string;
  demoID: string;
  stepActive: any;
  properties: HotspotProperties;
  onPositionChange?: (updatedStep: any) => void;
  onEditElementContent?: (currentElementContent: string) => void;
  onOpenHotspotProperties?: () => void;
  isBlurMode?: boolean;
  blurRegions?: any[];
  onBlurRegionChange?: (regions: any[]) => void;
  isHotspotPropertiesOpen?: boolean;
}

export function Hotspot(props: HotspotProps) {
  const dispatch = useAppDispatch();
  const { session } = useAuth();
  const { toast } = useToast();
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ x: number; y: number } | null>(
    null
  );
  const [scale, setScale] = useState(1);
  const [isClicked, setIsClicked] = useState(false);
  const [isActiveDot, setIsActiveDot] = useState(true);
  const [isActiveText, setIsActiveText] = useState(false);
  const [isRightSide, setIsRightSide] = useState(false);

  const [isDrawing, setIsDrawing] = useState(false);
  const [currentRegion, setCurrentRegion] = useState<any>(null);
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [localBlurRegions, setLocalBlurRegions] = useState<any[]>(
    props.blurRegions || []
  );
  const [blurRegions, setBlurRegions] = useState<any[]>([]);
  const [removingRegions, setRemovingRegions] = useState<Set<string>>(
    new Set()
  );

  // Add selectors for coordinate update state
  const updateCoordsLoading = useAppSelector(
    (state) => state.demoEditReducer.updateCoordsLoading
  );
  const updateCoordsError = useAppSelector(
    (state) => state.demoEditReducer.updateCoordsError
  );
  const updateCoordsResponse = useAppSelector(
    (state) => state.demoEditReducer.updateCoordsResponse
  );
  const demoStepsDetails = useAppSelector(
    (state) => state.demoReducer.demoByStepResponse
  );
  const BlurDataResponse = useAppSelector(
    (state) => state.demoEditReducer.saveGetBlurRegionResponse
  );

  // Calculate scale based on container width and original screen width
  const calculateScale = () => {
    if (!containerRef.current || !props.stepActive?.screen_width) return 1;
    return containerRef.current.clientWidth / props.stepActive.screen_width;
  };

  // Update positions when container size changes
  useEffect(() => {
    const updateScale = () => {
      const newScale = calculateScale();
      setScale(newScale);
    };

    const resizeObserver = new ResizeObserver(updateScale);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => resizeObserver.disconnect();
  }, [props.stepActive?.screen_width]);

  // Update position when step active changes or scale changes
  useEffect(() => {
    if (
      props.stepActive &&
      props.stepActive.x_coordinate !== undefined &&
      props.stepActive.y_coordinate !== undefined
    ) {
      setPosition({
        x: props.stepActive.x_coordinate,
        y: props.stepActive.y_coordinate,
      });

      // Check if the hotspot is on the right side of the image
      if (containerRef.current && props.stepActive.screen_width) {
        const threshold = props.stepActive.screen_width * 0.75; // 75% of screen width - better threshold
        setIsRightSide(props.stepActive.x_coordinate > threshold);
      }
    }
  }, [props.stepActive, scale]);

  // Handle coordinate update response
  useEffect(() => {
    // if (updateCoordsResponse && !updateCoordsLoading) {
    //   toast({
    //     variant: 'default',
    //     title: 'Coordinates updated successfully',
    //     duration: 2000
    //   });
    // }
    if (updateCoordsError) {
      toast({
        variant: 'destructive',
        title: 'Error updating coordinates',
        description: updateCoordsError.message || 'An error occurred',
        duration: 2000
      });
    }
  }, [updateCoordsResponse, updateCoordsError, updateCoordsLoading]);

  const handleClick = async (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>
  ) => {
    if (
      !containerRef.current ||
      !props.stepActive ||
      props.stepActive.id !== props.stepID
    )
      return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.round((event.clientX - rect.left) / scale);
    const y = Math.round((event.clientY - rect.top) / scale);

    // Update local position immediately for visual feedback
    setPosition({ x, y });

    // Determine the best position based on click location
    let bestPosition: 'Top' | 'Left' | 'Right' | 'Bottom' =
      props.properties.position;

    const screenWidth = props.stepActive?.screen_width || rect.width;
    const screenHeight = props.stepActive?.screen_height || rect.height;

    // Calculate distances to edges
    const distanceToLeft = x;
    const distanceToRight = screenWidth - x;
    const distanceToTop = y;
    const distanceToBottom = screenHeight - y;

    // Find the largest distance to determine the best position
    const distances = [
      { position: 'Left' as const, distance: distanceToLeft },
      { position: 'Right' as const, distance: distanceToRight },
      { position: 'Top' as const, distance: distanceToTop },
      { position: 'Bottom' as const, distance: distanceToBottom },
    ];

    // Sort distances in descending order
    distances.sort((a, b) => b.distance - a.distance);

    // Use the position with the most space
    bestPosition = distances[0].position;

    try {
      // Call API to update coordinates
      await dispatch(
        updateStepCoordinates(
          {
            stepId: props.stepID,
            ycoordinate: y,
            xcoordinate: x,
            position: bestPosition,
            show_navigation: props.stepActive.show_navigation,
            show_text: props.stepActive.show_text,
            hotspot_transparency: props.stepActive.hotspot_transparency,
            is_hotspot_enabled: true,
            elementContent: props.stepActive.element_content,
          },
          props.stepActive.demo_id,
          session.access_token
        )
      );

      await dispatch(
        FetchDemoByStep(props.stepActive.demo_id, session.access_token)
      );

      // Notify parent component
      if (props.onPositionChange) {
        props.onPositionChange({
          ...props.stepActive,
          xcoordinate: x,
          ycoordinate: y,
          position: bestPosition,
        });
      }
    } catch (error) {
      console.error('Error updating coordinates:', error);
      toast({
        variant: 'destructive',
        title: 'Error updating hotspot position',
        description: 'Please try again',
        duration: 2000,
      });
    }
  };

  const rgbaColor = (color: { r: number; g: number; b: number; a: number }) => {
    return `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a})`;
  };

  const { properties } = props;

  useEffect(() => {
    if (demoStepsDetails?.demoStep?.length > 0) {
      if (Array.isArray(demoStepsDetails.blur)) {
        const currentStepBlurRegions = demoStepsDetails.blur
          .filter(
            (region: any) =>
              region.step_id === props.stepID &&
              region.x_coordinate !== null &&
              region.y_coordinate !== null
          )
          .map((region: any, index: number) => ({
            ...region,
            id: region.id || `blur-region-${index}`,

            width: Math.abs(region.width || 0),
            height: Math.abs(region.height || 0),
          }));

        setBlurRegions(currentStepBlurRegions);

        setLocalBlurRegions(currentStepBlurRegions);
      }
    }
  }, [demoStepsDetails, props.stepID]);

  // Update local blur regions when props change
  useEffect(() => {
    if (props.blurRegions && props.blurRegions.length > 0) {
      const processedRegions = props.blurRegions.map(
        (region: any, index: number) => ({
          ...region,
          id: region.id || `local-blur-${index}`,
          x_coordinate: region.x_coordinate || region.x,
          y_coordinate: region.y_coordinate || region.y,
          width: Math.abs(region.width || 0),
          height: Math.abs(region.height || 0),
        })
      );
      setLocalBlurRegions(processedRegions);
    } else {
      setLocalBlurRegions([]);
    }
  }, [props.blurRegions]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!props.isBlurMode) return;

      if (event.key === 'Delete' || event.key === 'Backspace') {
        if (selectedRegion) {
          handleDeleteRegion(selectedRegion);
        }
      }

      if (event.key === 'Escape') {
        setSelectedRegion(null);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [props.isBlurMode, selectedRegion, localBlurRegions, blurRegions]);

  // Update these blur region handlers in your Hotspot component
  const handleBlurMouseDown = (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>
  ) => {
    if (!props.isBlurMode || !containerRef.current) return;

    // Prevent default click behavior
    event.preventDefault();
    event.stopPropagation();

    const rect = containerRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / scale;
    const y = (event.clientY - rect.top) / scale;

    // Start drawing from this point
    setIsDrawing(true);
    setCurrentRegion({
      id: Date.now().toString(),
      x,
      y,
      width: 0,
      height: 0,
    });
  };

  const handleBlurMouseMove = (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>
  ) => {
    if (
      !props.isBlurMode ||
      !isDrawing ||
      !currentRegion ||
      !containerRef.current
    )
      return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / scale;
    const y = (event.clientY - rect.top) / scale;

    // Update the size as user drags
    setCurrentRegion(
      (
        prev: {
          id: string;
          x: number;
          y: number;
          width: number;
          height: number;
        } | null
      ) => {
        if (!prev) return null;
        return {
          ...prev,
          width: x - prev.x,
          height: y - prev.y,
        };
      }
    );
  };

  const handleBlurMouseUp = () => {
    if (!props.isBlurMode || !isDrawing || !currentRegion) return;

    // Only create region if it has some size
    if (
      Math.abs(currentRegion.width) > 5 &&
      Math.abs(currentRegion.height) > 5
    ) {
      // Normalize coordinates (handle drawing in any direction)
      const finalRegion = {
        id: currentRegion.id,
        x: Math.round(
          currentRegion.width > 0
            ? currentRegion.x
            : currentRegion.x + currentRegion.width
        ),
        y: Math.round(
          currentRegion.height > 0
            ? currentRegion.y
            : currentRegion.y + currentRegion.height
        ),
        width: Math.round(currentRegion.width),
        height: Math.round(currentRegion.height),
      };

      const updatedLocalRegions = [...localBlurRegions, finalRegion];
      const updatedBlurRegions = [...blurRegions, finalRegion];

      setLocalBlurRegions(updatedLocalRegions);
      setBlurRegions(updatedBlurRegions);

      // Notify parent component
      if (props.onBlurRegionChange) {
        props.onBlurRegionChange(updatedLocalRegions);
      }
    }

    // Reset drawing state
    setIsDrawing(false);
    setCurrentRegion(null);
  };

  // Select a region
  const handleRegionClick = (event: React.MouseEvent, regionId: string) => {
    if (!props.isBlurMode) return;

    event.stopPropagation();
    event.preventDefault();

    setSelectedRegion(regionId);
  };

  // Delete a region
  const handleDeleteRegion = async (regionId: string) => {
    if (!props.isBlurMode) return;

    setRemovingRegions((prev) => new Set([...prev, regionId]));

    try {
      const actualBlurRegion = demoStepsDetails?.blur?.find(
        (region: any) =>
          region.id === regionId ||
          region.blur_id === regionId ||
          `blur-region-${demoStepsDetails.blur.indexOf(region)}` === regionId
      );

      if (!actualBlurRegion) {
        throw new Error('Blur region not found');
      }

      const databaseId = actualBlurRegion.blur_id || actualBlurRegion.id;

      const deleteBlurReq = {
        demoId: props.demoID,
        blurRegions: [
          {
            id: databaseId,
          },
        ],
      };

      await dispatch(
        deleteBlur(props.stepID, deleteBlurReq, session.access_token)
      );

      toast({
        variant: 'default',
        title: 'Blur region deleted successfully',
        duration: 2000,
      });

      // Update local state without refreshing the entire demo
      const updatedLocalRegions = localBlurRegions.filter(
        (region) => region.id !== regionId
      );
      const updatedBlurRegions = blurRegions.filter(
        (region) => region.id !== regionId
      );

      setLocalBlurRegions(updatedLocalRegions);
      setBlurRegions(updatedBlurRegions);
      setSelectedRegion(null);
      setRemovingRegions((prev) => {
        const newSet = new Set(prev);
        newSet.delete(regionId);
        return newSet;
      });

      if (props.onBlurRegionChange) {
        props.onBlurRegionChange(updatedLocalRegions);
      }
    } catch (error) {
      console.error('Error deleting blur region:', error);
      toast({
        variant: 'destructive',
        title: 'Failed to delete blur region',
        description: 'Please try again',
       duration: 2000
      });

      setRemovingRegions((prev) => {
        const newSet = new Set(prev);
        newSet.delete(regionId);
        return newSet;
      });
    }
  };

  return (
    <div
      className={`${styles['hotspotContainer']} ${
        props.isBlurMode
          ? 'cursor-crosshair'
          : props.isHotspotPropertiesOpen
          ? 'cursor-pointer'
          : ''
      }`}
      onClick={
        !props.isBlurMode && props.isHotspotPropertiesOpen
          ? handleClick
          : undefined
      }
      onMouseDown={props.isBlurMode ? handleBlurMouseDown : undefined}
      onMouseMove={props.isBlurMode ? handleBlurMouseMove : undefined}
      onMouseUp={props.isBlurMode ? handleBlurMouseUp : undefined}
      onMouseLeave={props.isBlurMode ? handleBlurMouseUp : undefined}
      ref={containerRef}
    >
      <Image
        src={props.activeImg}
        style={{
          width: '100%',
          height: 'auto',
          aspectRatio:
            props.stepActive?.screen_width && props.stepActive?.screen_height
              ? `${props.stepActive.screen_width}/${props.stepActive.screen_height}`
              : 'auto',
        }}
      />

      {/* Render blur regions */}
      {blurRegions
        .filter(
          (region: any) =>
            region.step_id === props.stepID &&
            region.x_coordinate !== null &&
            region.y_coordinate !== null
        )
        .map((region: any, index: number) => {
          const className = [
            styles['blurRegion'],
            'absolute',
            props.isBlurMode ? styles['editing'] : '',
            selectedRegion === region.id ? styles['selected'] : '',
            removingRegions.has(region.id) ? styles['blurRegionRemoving'] : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <div
              key={region.id || `blur-region-${index}`}
              className={className}
              style={{
                left: `${region.x_coordinate * scale}px`,
                top: `${region.y_coordinate * scale}px`,
                width: `${Math.abs(region.width) * scale}px`,
                height: `${Math.abs(region.height) * scale}px`,
                pointerEvents: props.isBlurMode ? 'auto' : 'none',
                zIndex: index + 1,
              }}
              onClick={
                props.isBlurMode
                  ? (e) => handleRegionClick(e, region.id)
                  : undefined
              }
            >
              {props.isBlurMode && selectedRegion === region.id && (
                <button
                  className={`${styles['deleteButton']} absolute -top-3 -right-3 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 transition-colors`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteRegion(region.id);
                  }}
                  title="Delete blur region"
                >
                  ×
                </button>
              )}
            </div>
          );
        })}

      {/* Render local blur regions */}
      {localBlurRegions.map((region: any, index: number) => {
        const className = [
          styles['blurRegion'],
          'absolute',
          props.isBlurMode ? styles['editing'] : '',
          selectedRegion === region.id ? styles['selected'] : '',
          removingRegions.has(region.id) ? styles['blurRegionRemoving'] : '',
        ]
          .filter(Boolean)
          .join(' ');

        return (
          <div
            key={region.id || `local-blur-${index}`}
            className={className}
            style={{
              left: `${
                region.x_coordinate
                  ? region.x_coordinate * scale
                  : region.x * scale
              }px`,
              top: `${
                region.y_coordinate
                  ? region.y_coordinate * scale
                  : region.y * scale
              }px`,
              width: `${Math.abs(region.width) * scale}px`,
              height: `${Math.abs(region.height) * scale}px`,
              pointerEvents: props.isBlurMode ? 'auto' : 'none',
              zIndex: 100 + index,
            }}
            onClick={
              props.isBlurMode
                ? (e) => handleRegionClick(e, region.id)
                : undefined
            }
          >
            {props.isBlurMode && selectedRegion === region.id && (
              <button
                className={`${styles['deleteButton']} absolute -top-3 -right-3 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 transition-colors`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteRegion(region.id);
                }}
                title="Delete blur region"
              >
                ×
              </button>
            )}
          </div>
        );
      })}

      {/* Currently drawing region */}
      {isDrawing && currentRegion && (
        <div
          className="absolute border-2 border-dashed border-blue-400 bg-blue-100 bg-opacity-10 animate-pulse"
          style={{
            left: `${currentRegion.x * scale}px`,
            top: `${currentRegion.y * scale}px`,
            width: `${currentRegion.width * scale}px`,
            height: `${currentRegion.height * scale}px`,
          }}
        />
      )}

      {/* Only show hotspot if not in blur mode and hotspot is enabled */}
      {!props.isBlurMode &&
        position &&
        props.stepActive?.is_hotspot_enabled !== false && (
          <>
            <div
              className={styles['hospot']}
              style={{
                position: 'absolute',
                top: position.y * scale,
                left: position.x * scale,
                transform: 'translate(-50%, -50%)',
                backgroundColor: rgbaColor(properties.backgroundColor),
                color: rgbaColor(properties.textColor),
              }}
            ></div>

            {/* <FeatureGate id="demo_edit_hotspot_background_color">
              {(isEnabled: boolean) => (
                <div
                  className="editModal"
                  style={{
                    zIndex: 2000,
                    position: 'absolute',
                    ...(properties.position === 'Top' && {
                      bottom:
                        (containerRef.current?.clientHeight || 0) -
                        position.y * scale +
                        35,
                      left: position.x * scale,
                      transform: 'translateX(-50%)',
                    }),
                    ...(properties.position === 'Bottom' && {
                      top: position.y * scale + 35,
                      left: position.x * scale,
                      transform: 'translateX(-50%)',
                    }),
                    ...(properties.position === 'Left' && {
                      top: position.y * scale,
                      right:
                        (containerRef.current?.clientWidth || 0) -
                        position.x * scale +
                        35,
                      transform: 'translateY(-50%)',
                    }),
                    ...(properties.position === 'Right' && {
                      top: position.y * scale,
                      left: position.x * scale + 35,
                      transform: 'translateY(-50%)',
                    }),
                    backgroundColor: rgbaColor(properties.backgroundColor),
                    color: rgbaColor(properties.textColor),
                    maxWidth: '250px',
                    minWidth: '150px',
                    padding: '8px',
                    borderRadius: '4px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      width: 0,
                      height: 0,
                      ...(properties.position === 'Top' && {
                        bottom: '-8px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        borderLeft: '8px solid transparent',
                        borderRight: '8px solid transparent',
                        borderTop: `8px solid ${rgbaColor(
                          properties.backgroundColor
                        )}`,
                      }),
                      ...(properties.position === 'Bottom' && {
                        top: '-8px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        borderLeft: '8px solid transparent',
                        borderRight: '8px solid transparent',
                        borderBottom: `8px solid ${rgbaColor(
                          properties.backgroundColor
                        )}`,
                      }),
                      ...(properties.position === 'Left' && {
                        right: '-8px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        borderTop: '8px solid transparent',
                        borderBottom: '8px solid transparent',
                        borderLeft: `8px solid ${rgbaColor(
                          properties.backgroundColor
                        )}`,
                      }),
                      ...(properties.position === 'Right' && {
                        left: '-8px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        borderTop: '8px solid transparent',
                        borderBottom: '8px solid transparent',
                        borderRight: `8px solid ${rgbaColor(
                          properties.backgroundColor
                        )}`,
                      }),
                      zIndex: 1,
                      transition: '0.3s',
                    }}
                  />
                  <H4
                    style={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      wordWrap: 'break-word',
                      margin: '0 0 8px 0',
                    }}
                  >
                    {properties.text
                      ? properties.text
                      : props.stepActive && props.stepActive.element_content
                      ? props.stepActive.element_content
                      : ''}
                  </H4>
                  <div
                    role="button"
                    className="cursor-pointer flex items-center"
                    style={{
                      justifyContent: 'flex-start',
                    }}
                    onMouseDown={(e) => {
                      e.stopPropagation();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (
                        props.onEditElementContent &&
                        props.stepActive?.element_content
                      ) {
                        props.onEditElementContent(
                          props.stepActive.element_content
                        );
                      }
                      if (props.onOpenHotspotProperties) {
                        props.onOpenHotspotProperties();
                      }
                    }}
                  >
                    <Button
                      variant="secondary"
                      size="sm"
                      style={{
                        backgroundColor: 'white',
                        color: rgbaColor(properties.backgroundColor),
                        border: `1px solid ${rgbaColor(
                          properties.backgroundColor
                        )}`,
                        borderRadius: '4px',
                        padding: '2px 8px',
                        fontSize: '12px',
                        lineHeight: '16px',
                        height: '24px',
                        minWidth: '48px',
                        cursor: !isEnabled ? 'not-allowed' : 'pointer',
                        transition: 'all 0.2s ease',
                        opacity: !isEnabled ? 0.5 : 1,
                        pointerEvents: !isEnabled ? 'none' : 'auto',
                      }}
                      onMouseEnter={(e) => {
                        if (!isEnabled) return;
                        e.currentTarget.style.backgroundColor = rgbaColor(
                          properties.backgroundColor
                        );
                        e.currentTarget.style.color = 'white';
                      }}
                      onMouseLeave={(e) => {
                        if (!isEnabled) return;
                        e.currentTarget.style.backgroundColor = 'white';
                        e.currentTarget.style.color = rgbaColor(
                          properties.backgroundColor
                        );
                      }}
                      disabled={!isEnabled}
                    >
                      Edit
                    </Button>
                  </div>
                </div>
              )}
            </FeatureGate> */}

            <FeatureGate id="demo_edit_hotspot_background_color">
              {(isEnabled: boolean) => {
                const handleDisabledClick = (e: React.MouseEvent) => {
                  e.stopPropagation();
                  window.location.href = '/billing';
                };

                return (
                  <div
                    className="editModal"
                    style={{
                      zIndex: 2000,
                      position: 'absolute',
                      ...(properties.position === 'Top' && {
                        bottom:
                          (containerRef.current?.clientHeight || 0) -
                          position.y * scale +
                          35,
                        left: position.x * scale,
                        transform: 'translateX(-50%)',
                      }),
                      ...(properties.position === 'Bottom' && {
                        top: position.y * scale + 35,
                        left: position.x * scale,
                        transform: 'translateX(-50%)',
                      }),
                      ...(properties.position === 'Left' && {
                        top: position.y * scale,
                        right:
                          (containerRef.current?.clientWidth || 0) -
                          position.x * scale +
                          35,
                        transform: 'translateY(-50%)',
                      }),
                      ...(properties.position === 'Right' && {
                        top: position.y * scale,
                        left: position.x * scale + 35,
                        transform: 'translateY(-50%)',
                      }),
                      backgroundColor: rgbaColor(properties.backgroundColor),
                      color: rgbaColor(properties.textColor),
                      maxWidth: '250px',
                      minWidth: '150px',
                      padding: '8px',
                      borderRadius: '4px',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                      cursor: !isEnabled ? 'pointer' : 'auto',
                    }}
                    onClick={(e) => {
                      if (!isEnabled) {
                        handleDisabledClick(e);
                      }
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        width: 0,
                        height: 0,
                        ...(properties.position === 'Top' && {
                          bottom: '-8px',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          borderLeft: '8px solid transparent',
                          borderRight: '8px solid transparent',
                          borderTop: `8px solid ${rgbaColor(
                            properties.backgroundColor
                          )}`,
                        }),
                        ...(properties.position === 'Bottom' && {
                          top: '-8px',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          borderLeft: '8px solid transparent',
                          borderRight: '8px solid transparent',
                          borderBottom: `8px solid ${rgbaColor(
                            properties.backgroundColor
                          )}`,
                        }),
                        ...(properties.position === 'Left' && {
                          right: '-8px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          borderTop: '8px solid transparent',
                          borderBottom: '8px solid transparent',
                          borderLeft: `8px solid ${rgbaColor(
                            properties.backgroundColor
                          )}`,
                        }),
                        ...(properties.position === 'Right' && {
                          left: '-8px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          borderTop: '8px solid transparent',
                          borderBottom: '8px solid transparent',
                          borderRight: `8px solid ${rgbaColor(
                            properties.backgroundColor
                          )}`,
                        }),
                        zIndex: 1,
                        transition: '0.3s',
                      }}
                    />
                    <H4
                      style={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        wordWrap: 'break-word',
                        margin: '0 0 8px 0',
                      }}
                    >
                      {properties.text
                        ? properties.text
                        : props.stepActive && props.stepActive.element_content
                        ? props.stepActive.element_content
                        : ''}
                    </H4>
                    <div
                      role="button"
                      className="cursor-pointer flex items-center"
                      style={{
                        justifyContent: 'flex-start',
                      }}
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isEnabled) {
                          handleDisabledClick(e);
                          return;
                        }
                        if (
                          props.onEditElementContent &&
                          props.stepActive?.element_content
                        ) {
                          props.onEditElementContent(
                            props.stepActive.element_content
                          );
                        }
                        if (props.onOpenHotspotProperties) {
                          props.onOpenHotspotProperties();
                        }
                      }}
                    >
                      <Button
                        variant="secondary"
                        size="sm"
                        style={{
                          backgroundColor: 'white',
                          color: rgbaColor(properties.backgroundColor),
                          border: `1px solid ${rgbaColor(
                            properties.backgroundColor
                          )}`,
                          borderRadius: '4px',
                          padding: '2px 8px',
                          fontSize: '12px',
                          lineHeight: '16px',
                          height: '24px',
                          minWidth: '48px',
                          cursor: !isEnabled ? 'pointer' : 'pointer',
                          transition: 'all 0.2s ease',
                          opacity: !isEnabled ? 0.7 : 1,
                        }}
                        onMouseEnter={(e) => {
                          if (!isEnabled) return;
                          e.currentTarget.style.backgroundColor = rgbaColor(
                            properties.backgroundColor
                          );
                          e.currentTarget.style.color = 'white';
                        }}
                        onMouseLeave={(e) => {
                          if (!isEnabled) return;
                          e.currentTarget.style.backgroundColor = 'white';
                          e.currentTarget.style.color = rgbaColor(
                            properties.backgroundColor
                          );
                        }}
                      >
                        Edit
                      </Button>
                    </div>
                  </div>
                );
              }}
            </FeatureGate>
          </>
        )}
      {updateCoordsLoading && (
        <div className="absolute top-2 right-2 animate-spin">
          <svg className="w-5 h-5 text-blue-500" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        </div>
      )}
    </div>
  );
}

export default Hotspot;
