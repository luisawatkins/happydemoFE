import {
  Button,
  Col,
  Div,
  H3,
  H4,
  H6,
  Row,
  Select,
  TextInput,
  useToast,
} from '@hd/ui-components';
import styles from './profile.module.scss';
import * as Yup from 'yup';
import { Field, Form, Formik } from 'formik';
import { useEffect, useState } from 'react';
import { useAuth } from '../../auth-scree/auth-provider/AuthProvider';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
  FetchUpdateProfile,
  FetchWorkspacesDetails,
  FetchDeleteProfile,
} from '../../../store/account/actions';
import {
  saveUpdateProfile,
  setUpdateProfileError,
} from '../../../store/account/reducer';
import { FaCamera } from 'react-icons/fa6';
import { FaCrown } from 'react-icons/fa6';
import { useNavigate } from 'react-router-dom';

/* eslint-disable-next-line */
export interface ProfileProps {}

export function Profile(props: ProfileProps) {
  const { session, logout } = useAuth();
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [demoCountNew, setDemoCount] = useState<number>(5);
  const [progress, setPrgress] = useState<any | any>(null);

  const getUserDetailsError = useAppSelector(
    (state) => state.accountReducer.getUserDetailsError
  );
  const getUserDetailsResponse = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );
  const getUserDetailsloading = useAppSelector(
    (state) => state.accountReducer.getUserDetailsloading
  );
  const updateProfileError = useAppSelector(
    (state: any) => state.accountReducer.updateProfileError
  );
  const updateProfileResponse = useAppSelector(
    (state) => state.accountReducer.updateProfileResponse
  );
  const updateProfileloading = useAppSelector(
    (state) => state.accountReducer.updateProfileloading
  );
  const sharedDemoListResponse = useAppSelector(
    (state: any) => state.folderReducer.sharedDemoListResponse
  );

  const demoListResponse = useAppSelector(
    (state: any) => state.demoReducer.demoListResponse
  );

  if (
    session &&
    !getUserDetailsError &&
    !getUserDetailsResponse &&
    !getUserDetailsloading
  ) {
    dispatch(FetchWorkspacesDetails(session.access_token));
  }

  const featureCountValidation = useAppSelector(
    (state) => state.featureReducer.featureCountValidation
  );
  // console.log("featureCountValidation",featureCountValidation.demo_quota)

  const navigate = useNavigate();

  const handleUpgradeClick = () => {
    navigate('/billing');
  };

  const formatDate = (dateValue: string | number) => {
    if (!dateValue) return 'N/A';

    const date =
      typeof dateValue === 'string' && dateValue.includes('T')
        ? new Date(dateValue) // ISO date (last_active)
        : new Date(Number(dateValue)); // Timestamp (created_at)

    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatDateTime = (dateValue: string) => {
    if (!dateValue) return 'N/A';
    const date = new Date(dateValue);
    return `${date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })} ${date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  };

  const SettingsSchema = Yup.object().shape({
    fullname: Yup.string()
      .required('Full name is required')
      .max(100, 'Full name cannot exceed 25 characters')
      .matches(
        /^[a-zA-Z][a-zA-Z\s]*$/,
        'Full name should not start with a digit or special character'
      ),

    phoneNumber: Yup.string()
      .required('Phone number is required')
      .matches(
        /^\d{10}$/,
        'Phone number must be exactly 10 digits and should not contain letters'
      ),

    email: Yup.string()
      .email('Invalid email format')
      .required('Email is required'),

    photoUrl: Yup.string().url('Invalid URL format'),
  });

  const [initialValues, setInitialValues] = useState({
    fullname: '',
    photoUrl: '',
    file: null as File | null,
    phoneNumber: '',
    email: '',
  });
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const demoCount = demoListResponse?.demo?.demos.length;
  useEffect(() => {
    if (
      (updateProfileResponse || updateProfileError) &&
      !updateProfileloading
    ) {
      if (updateProfileResponse && !updateProfileError) {
        dispatch(saveUpdateProfile(null as any));
        dispatch(FetchWorkspacesDetails(session.access_token));
        toast({
          variant: 'default',
          title: 'Profile has been updated successfully!',
          duration: 2000,
        });
      }
      if (updateProfileError) {
        dispatch(setUpdateProfileError(null as any));
        toast({
          variant: 'destructive',
          title: updateProfileError,
          duration: 2000,
        });
      }
    }

    if (getUserDetailsResponse) {
      setInitialValues((prevValues) => ({
        ...prevValues,
        fullname: getUserDetailsResponse.full_name || '',
        photoUrl: getUserDetailsResponse.avatar_url || '',
        phoneNumber: getUserDetailsResponse.phone || '',
        email: getUserDetailsResponse.email || '',
      }));
      setAvatarUrl(getUserDetailsResponse.avatar_url || null);
    }
  }, [
    getUserDetailsError,
    getUserDetailsResponse,
    getUserDetailsloading,
    updateProfileError,
    updateProfileResponse,
    updateProfileloading,
  ]);

  const handleDeleteFile = () => {
    setUploadedImageUrl('');
    setAvatarUrl(null);
  };

  const handleDeleteProfile = () => {
    if (!session?.access_token) return;
    setAvatarUrl(null);
    setUploadedImageUrl(null);
    dispatch(FetchDeleteProfile({ message: '' }, session.access_token));
  };

  useEffect(() => {
    const progress =
      (Number(featureCountValidation?.demo_quota?.used) /
        Number(featureCountValidation?.demo_quota?.quota)) *
      100;
    setPrgress(progress);
  }, [featureCountValidation]);

  return (
    <div className={styles['container']}>
      <Formik
        initialValues={initialValues}
        enableReinitialize
        validationSchema={SettingsSchema}
        onSubmit={(values, { setSubmitting }) => {
          const formData = new FormData();
          if (values.file) {
            formData.append('file', values.file);
          }
          formData.append('phone', values.phoneNumber);
          formData.append('full_name', values.fullname);

          dispatch(FetchUpdateProfile(formData, session.access_token));

          setSubmitting(false);
        }}
      >
        {({
          values,
          errors,
          touched,
          dirty,
          isValid,
          setFieldValue,
          handleSubmit,
          isSubmitting,
          validateForm,
        }) => {
          // const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
          //   const file = event.target.files?.[0];
          //   if (file) {
          //     setFieldValue('file', file);
          //     const reader = new FileReader();
          //     reader.onload = (e) => {
          //       setAvatarUrl(e.target?.result as string);
          //     };
          //     reader.readAsDataURL(file);
          //   }
          // };

          // File type validation constants
          const ALLOWED_FILE_TYPES = [
            'image/jpeg',
            'image/jpg',
            'image/png',
          ] as const;
          const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png'] as const;
          const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB in bytes

          // Type for the validation result
          interface FileValidationResult {
            isValid: boolean;
            error?: string;
          }

          // File validation function
          const validateImageFile = (file: File): FileValidationResult => {
            // Check file type by MIME type
            if (!ALLOWED_FILE_TYPES.includes(file.type as any)) {
              return {
                isValid: false,
                error:
                  'File type not supported. Please upload JPG, JPEG, or PNG files only.',
              };
            }

            // Additional check by file extension (as a backup)
            const fileName = file.name.toLowerCase();
            const hasValidExtension = ALLOWED_EXTENSIONS.some((ext) =>
              fileName.endsWith(ext)
            );

            if (!hasValidExtension) {
              return {
                isValid: false,
                error:
                  'Invalid file extension. Please upload JPG, JPEG, or PNG files only.',
              };
            }

            // Check file size (optional)
            if (file.size > MAX_FILE_SIZE) {
              return {
                isValid: false,
                error:
                  'File size too large. Please upload an image smaller than 5MB.',
              };
            }

            return { isValid: true };
          };

          // Refactored file change handler
          const handleFileChange = (
            event: React.ChangeEvent<HTMLInputElement>
          ) => {
            const file = event.target.files?.[0];

            if (!file) {
              return;
            }

            // Validate the file
            const validation = validateImageFile(file);

            if (!validation.isValid) {
              // Show error message (you can customize this based on your UI library)
              alert(validation.error); // Replace with your preferred notification method

              // Clear the input
              event.target.value = '';
              return;
            }

            try {
              // Set the file in form
              setFieldValue('file', file);

              // Create file reader to preview the image
              const reader = new FileReader();

              reader.onload = (e) => {
                const result = e.target?.result as string;
                if (result) {
                  setAvatarUrl(result);
                }
              };

              reader.onerror = () => {
                alert('Error reading file. Please try again.');
                event.target.value = '';
              };

              reader.readAsDataURL(file);
            } catch (error) {
              console.error('Error processing file:', error);
              alert('Error processing file. Please try again.');
              event.target.value = '';
            }
          };

          // Alternative version with toast notifications (if you're using a toast library)
          const handleFileChangeWithToast = (
            event: React.ChangeEvent<HTMLInputElement>
          ) => {
            const file = event.target.files?.[0];

            if (!file) {
              return;
            }

            const validation = validateImageFile(file);

            if (!validation.isValid) {
              // Replace with your toast notification
              // toast.error(validation.error);
              // Or use your specific notification method:
              // showErrorNotification(validation.error);

              alert(validation.error); // Fallback to alert
              event.target.value = '';
              return;
            }

            try {
              setFieldValue('file', file);

              const reader = new FileReader();
              reader.onload = (e) => {
                const result = e.target?.result as string;
                if (result) {
                  setAvatarUrl(result);
                  // Optional success message
                  // toast.success('Image uploaded successfully!');
                }
              };

              reader.onerror = () => {
                // toast.error('Error reading file. Please try again.');
                alert('Error reading file. Please try again.');
                event.target.value = '';
              };

              reader.readAsDataURL(file);
            } catch (error) {
              console.error('Error processing file:', error);
              // toast.error('Error processing file. Please try again.');
              alert('Error processing file. Please try again.');
              event.target.value = '';
            }
          };

          // Usage example with the updated input element
          const FileUploadInput = () => {
            return (
              <input
                id="profile-upload"
                type="file"
                accept=".jpg,.jpeg,.png,image/jpeg,image/png" // This provides client-side filtering
                className="hidden-input"
                onChange={handleFileChange}
                aria-label="Upload profile picture"
              />
            );
          };
          // Check if form has any errors
          const hasErrors = Object.keys(errors).length > 0;

          return (
            <Form>
              <style>{`
        .main_body {
          background: #f9f9f9 !important;
        }
          .nav
          {
          background: #f9f9f9 !important;
          border-bottom: transparent !important
          }
          .wrapper-container
          {
          background-color: #f9fafb !important
          }
           .nav-item .nav-link.active {
   color: #FF6D00 !important;
   }
   .nav-item .nav-link::after {
   border-radius: 0.25rem 0.25rem !important;
             }
`}</style>
              <Row>
                <Col sm="12" md="12" lg="12" xl="8">
                  <div className="bg-white shadow-sm rounded-xl border border-gray-200 p-6 w-full mt-4">
                    <Row className="">
                      <Col sm="12">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-3">
                          <h2 className="text-md font-semibold text-gray-900 mb-2 md:mb-0">
                            Profile Photo
                          </h2>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-start gap-4">
                          <div className="relative group self-center sm:self-start">
                            {avatarUrl ? (
                              <img
                                src={avatarUrl}
                                alt="Profile"
                                className="rounded-full w-24 h-24 object-cover border-1 border-gray-300"
                              />
                            ) : (
                              <div className="rounded-full w-24 h-24 flex items-center justify-center text-xl font-bold text-gray-700 bg-gray-200 border-1 border-gray-300">
                                {values.fullname
                                  ? values.fullname
                                      .split(' ')
                                      .map((name) => name[0])
                                      .slice(0, 2)
                                      .join('')
                                      .toUpperCase()
                                  : 'U'}
                              </div>
                            )}
                            <label
                              htmlFor="profile-upload"
                              className="absolute bottom-0 right-1 bg-orange-500 text-white rounded-full p-1.5 cursor-pointer"
                            >
                              <FaCamera />
                            </label>

                            <input
                              id="profile-upload"
                              type="file"
                              onChange={handleFileChange}
                              accept="image/jpeg, image/png, image/jpg"
                              className="hidden"
                            />
                          </div>
                          <div className="flex flex-col items-center sm:items-start space-y-2">
                            <div className="flex flex-col sm:flex-row sm:space-x-3 gap-2 sm:gap-0">
                              <label
                                htmlFor="profile-upload"
                                className="bg-orange-500 cursor-pointer text-white px-4 py-2 rounded hover:bg-orange-600 transition-colors w-auto !h-[34px] !leading-[32px] pt-0 pb-0"
                              >
                                Uplaod Photo
                              </label>

                              <button onClick={handleDeleteProfile}>
                                <label
                                  className="bg-gray-200 text-gray-800 cursor-pointer px-4 py-2 rounded hover:bg-gray-300 transition-colors w-auto !h-[34px] !leading-[32px] pt-0 pb-0 text-xs"
                                  htmlFor="profile-delete"
                                >
                                  Remove
                                </label>
                              </button>
                            </div>

                            <p
                              className="font-normal text-gray-500"
                              style={{ fontSize: '10px' }}
                            >
                              JPG, PNG or JPEG. Max size 5MB.
                            </p>
                          </div>
                        </div>
                      </Col>
                    </Row>
                  </div>

                  <div className="bg-white shadow-sm rounded-xl border border-gray-200 p-6 w-full mt-4">
                    <Row>
                      <Col sm="12">
                        <div className="d-flex mb-3 align-items-center justify-content-between">
                          <h2 className="text-md font-semibold text-gray-900 mb-0">
                            Personal Information
                          </h2>
                        </div>
                      </Col>

                      <Col sm="12" className="">
                        <label
                          htmlFor="fullname"
                          className="!text-[14px] !font-medium"
                        >
                          Full Name
                        </label>
                        <Field
                          className="mb-1"
                          name="fullname"
                          as={TextInput}
                          type="text"
                          placeholder=""
                          isValid={touched.fullname && !errors.fullname}
                          isInvalid={!!errors.fullname && touched.fullname}
                          maxLength={100}
                        />
                        <Row className="align-items-center justify-between">
                          <Col sm="10">
                            <div>
                              {errors.fullname && touched.fullname && (
                                <div className="text-danger text-xs">
                                  {errors.fullname}
                                </div>
                              )}
                            </div>
                          </Col>
                          <Col sm="2">
                            <span className="text-danger !text-xs text-right d-block">
                              {values.fullname.length} / 100
                            </span>
                          </Col>
                        </Row>
                      </Col>

                      {/* Phone Number Field */}

                      <Col sm="12" className="mb-3">
                        <label
                          htmlFor="phoneNumber"
                          className="!text-[14px] !font-medium"
                        >
                          Phone No
                        </label>
                        <Field
                          name="phoneNumber"
                          as={TextInput}
                          type="text"
                          inputMode="numeric"
                          maxLength={15}
                          placeholder=""
                          isValid={touched.phoneNumber && !errors.phoneNumber}
                          isInvalid={
                            !!errors.phoneNumber && touched.phoneNumber
                          }
                          onInput={(e: React.ChangeEvent<HTMLInputElement>) => {
                            e.target.value = e.target.value.replace(
                              /[^0-9]/g,
                              ''
                            );
                          }}
                          className="mb-1"
                        />
                        {errors.phoneNumber && touched.phoneNumber && (
                          <div className="text-danger mt-1 text-xs">
                            {errors.phoneNumber}
                          </div>
                        )}
                      </Col>

                      {/* Email Field */}

                      <Col sm="12" className="mb-3">
                        <label
                          htmlFor="email"
                          className="!text-[14px] !font-medium"
                        >
                          Email ID
                        </label>
                        <Field
                          name="email"
                          as={TextInput}
                          type="text"
                          placeholder=""
                          readOnly
                          isValid={touched.email && !errors.email}
                          isInvalid={!!errors.email && touched.email}
                          style={{ color: 'grey' }}
                        />
                        {errors.email && touched.email && (
                          <div className="!text-[12px] !font-small text-danger mt-1">
                            {errors.email}
                          </div>
                        )}
                      </Col>

                      <Col sm="12" className="justify-content-start mx-0 gap-3">
                        <Button
                          type="submit"
                          style={{
                            backgroundColor: '#ff6d00',
                            border: '1px solid #f59622',
                          }}
                          width="156px"
                          loading={updateProfileloading || isSubmitting}
                          disabled={
                            (!dirty && !avatarUrl) || isSubmitting // 🔑 allow avatar or any field change
                          }
                          onClick={() => {
                            validateForm().then((errors) => {
                              if (
                                Object.keys(errors).length === 0 ||
                                avatarUrl
                              ) {
                                // ✅ Allow submit if no errors OR photo uploaded
                                handleSubmit();
                              } else {
                                // Touch fields to show errors
                                const fieldNames: Array<keyof typeof values> = [
                                  'fullname',
                                  'photoUrl',
                                  'file',
                                  'phoneNumber',
                                  'email',
                                ];
                                fieldNames.forEach((fieldName) => {
                                  setFieldValue(
                                    fieldName,
                                    values[fieldName],
                                    true
                                  );
                                });

                                toast({
                                  variant: 'destructive',
                                  title:
                                    'Please fix the form errors before submitting',
                                  duration: 2000,
                                });
                              }
                            });
                          }}
                        >
                          Save Changes
                        </Button>
                      </Col>
                    </Row>
                  </div>
                </Col>
                <Col sm="12" md="12" lg="12" xl="4">
                  <div className="w-full  rounded-xl border border-gray-200 shadow-sm bg-white p-6 mt-4">
                    {/* Title */}
                    <h2 className="text-md font-semibold text-gray-900 mb-0 Account Summary mb-4">
                      Account Summary
                    </h2>

                    {/* Plan Info */}
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-green-100 text-green-700 flex items-center justify-center rounded-[8px]">
                        <FaCrown />
                      </div>
                      <div>
                        <p className="text-sm font-normal text-gray-800">
                          {/* {getUserDetailsResponse.plan} */}
                          {getUserDetailsResponse?.plan
                            ?.charAt(0)
                            .toUpperCase() +
                            getUserDetailsResponse?.plan
                              ?.slice(1)
                              .toLowerCase() || 'Free Plan'}
                        </p>
                        <p
                          className="text-xs text-gray-400 font-normal"
                          style={{ fontSize: '11px' }}
                        >
                          <span>Start date on :</span>
                          <span
                            className=" text-xs"
                            style={{ marginLeft: '6px', fontSize: '10px' }}
                          >
                            {formatDate(getUserDetailsResponse?.created_at)}
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Usage Bar */}
                    <div className="bg-orange-50 rounded-[8px] p-3 mb-4 pt-2">
                      <div className="flex justify-between text-sm font-medium text-orange-800 mb-1">
                        <span style={{ fontSize: '11px' }}>
                          Demo Consumption
                        </span>
                        <span style={{ fontSize: '11px' }}>
                          {/* {sharedDemoListResponse?.demo?.category?.SHARED_WORKSPACE || "0"}{' '} */}
                          {featureCountValidation?.demo_quota?.used}/{' '}
                          {featureCountValidation?.demo_quota?.quota}
                        </span>
                      </div>

                      <div className="w-full h-1 bg-orange-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-orange-500 transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Info List */}
                    <div className="space-y-2 text-sm text-gray-700 mb-4 border-t border-b pt-3 pb-3">
                      <div className="flex justify-between">
                        <span className="text-xs">User Role</span>
                        <span className="font-semibold text-xs">
                          {getUserDetailsResponse?.role || 'Admin'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-xs">Team Size</span>
                        <span className="font-semibold text-xs">
                          {getUserDetailsResponse?.totalMembers}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-xs">Last Active</span>
                        <span className="font-semibold text-xs">
                          {formatDateTime(getUserDetailsResponse?.last_active)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-xs">Joined On</span>
                        <span className="font-semibold text-xs">
                          {formatDate(getUserDetailsResponse?.created_at)}
                        </span>
                      </div>
                    </div>

                    {/* Button */}
                    <button
                      className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 transition-colors !h-[34px] !leading-[32px] pt-0 pb-0 !w-full text-sm"
                      onClick={handleUpgradeClick}
                    >
                      Upgrade Plan
                    </button>
                  </div>
                </Col>
              </Row>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
}

export default Profile;
