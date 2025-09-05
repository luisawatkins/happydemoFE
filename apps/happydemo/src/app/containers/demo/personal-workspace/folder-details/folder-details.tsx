import {
  Button,
  Card,
  Col,
  H1,
  H2,
  H4,
  H5,
  H6,
  Image,
  Row,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  TextInput,
  useToast,
} from '@hd/ui-components';
import styles from './folder-details.module.scss';
import { useAuth } from '../../../auth-scree/auth-provider/AuthProvider';
import { useAppDispatch, useAppSelector } from '../../../../store/hooks';
import { useNavigate, useParams } from 'react-router-dom';
import { FetchPersonalDemoList, getFolderDemoDetailsRequest } from '../../../../store/folder/actions';
import { useEffect, useState } from 'react';
import { DateUtils } from '@api-sdk';
import { Dropdown } from 'react-bootstrap';
import {
  FetchDemoByStep,
  FetchDeleteDemo,
  FetchMoveDemoInFolder,
  FetchUpdateDemoReq,
  moveDemoOutOfFolder,
  FetchMoveDemoDefaultToFolder,
  FetchDemoList,
} from '../../../../store/demo/actions';
import {
  FetchfolderList,
  FetchDeletefolder,
} from '../../../../store/folder/actions';
import {
  saveDeleteDemo,
  saveMoveDemoInFolder,
  saveUpdateDemoNameCatagary,
  setMoveDemoInFolderError,
} from '../../../../store/demo/reducer';
import { Field, Form, Formik } from 'formik';
import * as Yup from 'yup';
import { FaEye, FaRocket } from 'react-icons/fa';
import { RiEarthFill, RiListOrdered2 } from 'react-icons/ri';
import { IoExtensionPuzzle } from 'react-icons/io5';
import { GiArrowCursor } from 'react-icons/gi';
import { FaRecordVinyl } from 'react-icons/fa';
import { FaCircleStop } from 'react-icons/fa6';
import { FaCheck } from 'react-icons/fa6';
import { LuCircleDashed } from 'react-icons/lu';

/* eslint-disable-next-line */
export interface FolderDetailsProps { }
export interface PaginationState {
  currentPage: number;
  perPage: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export function FolderDetails(props: FolderDetailsProps) {

  const role = localStorage.getItem('WSrole');
  const { session } = useAuth();
  const { toast } = useToast();
  const navigation = useNavigate();
  const dispatch = useAppDispatch();
  const { id } = useParams();
  const categoryType = 'personal';
  const [moveModalStep, setMoveModalStep] = useState<'destination' | 'folders'>(
    'destination'
  );
  const [selectedDestinationType, setSelectedDestinationType] = useState<
    'shared' | 'personal' | null
  >(null);
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);

  // State for modals and dropdowns
  const [moveDemoInFolder, setMoveDemoInFolder] = useState({
    demoId: '',
    show: false,
  });
  const [showMoveDemo, setShowMoveDemo] = useState({
    id: '',
    name: '',
    folderId: '',
    show: false,
  });
  const [remainDemo, setRemainDemo] = useState({
    id: '',
    name: '',
    show: false,
  });
  const [deleteDemo, setDeleteDemo] = useState({
    id: '',
    showDeleteModal: false,
  });

  const [folderPagination, setFolderPagination] = useState<PaginationState>({
    currentPage: 1,
    perPage: 10,
    totalItems: 0,
    totalPages: 0,
    hasNext: false,
    hasPrevious: false,
  });

  // Selectors
  const folderDemoDetailsError = useAppSelector(
    (state) => state.folderReducer.folderDemoDetailsError
  );
  const folderDemoDetailsLoading = useAppSelector(
    (state) => state.folderReducer.folderDemoDetailsLoading
  );
  const folderDemoDetailsResponse = useAppSelector(
    (state) => state.folderReducer.folderDemoDetailsResponse
  );
  // Additional selectors for demo operations
  const deleteDemoResponse = useAppSelector(
    (state) => state.demoReducer.deleteDemoResponse
  );
  const deleteDemoError = useAppSelector(
    (state: any) => state.demoReducer.deleteDemoError
  );
  const deleteDemoloading = useAppSelector(
    (state) => state.demoReducer.deleteDemoLoading
  );

  const updateDemoNameCatagaryError = useAppSelector(
    (state: any) => state.demoReducer.updateDemoNameCatagaryError
  );
  const updateDemoNameCatagaryloading = useAppSelector(
    (state) => state.demoReducer.updateDemoNameCatagaryloading
  );
  const updateDemoNameCatagaryResponse = useAppSelector(
    (state) => state.demoReducer.updateDemoNameCatagaryResponse
  );

  const moveDemoInFolderResponse = useAppSelector(
    (state) => state.demoReducer.moveDemoInFolderResponse
  );
  const moveDemoInFolderError = useAppSelector(
    (state: any) => state.demoReducer.moveDemoInFolderError
  );
  const moveDemoInFolderLoading = useAppSelector(
    (state) => state.demoReducer.moveDemoInFolderLoading
  );

  const folderListResponse = useAppSelector(
    (state: any) => state.folderReducer.folderListResponse
  );

  const getUserDetailsResponse = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );

  // Validation schemas
  const demospaceSchema = Yup.object().shape({
    folderName: Yup.string().required('Demo Name is required'),
  });

  if (
    (!folderDemoDetailsResponse || folderDemoDetailsResponse.id !== id) &&
    !folderDemoDetailsLoading &&
    id
  ) {
    dispatch(
      getFolderDemoDetailsRequest(id, categoryType, session.access_token)
    );
  }

  const handleOpenPrview = (id: string) => {
    navigation(`/demo/${id}`);
    dispatch(FetchDemoByStep(id, session.access_token));
  };

  const handleDeleteDemo = () => {
    if (deleteDemo.id) {
      const newVal = {
        id: deleteDemo.id,
      };
      dispatch(FetchDeleteDemo(newVal, session.access_token));
    }
  };

  const closeMoveDemo = () => {
    setShowMoveDemo({
      id: '',
      folderId: '',
      name: '',
      show: false,
    });
  };

  // Effects for handling responses
  useEffect(() => {
    if ((deleteDemoResponse || deleteDemoError) && !deleteDemoloading) {
      setDeleteDemo({
        id: '',
        showDeleteModal: false,
      });
      if (
        deleteDemoResponse &&
        !deleteDemoError &&
        session &&
        getUserDetailsResponse &&
        getUserDetailsResponse.defaultWorkspace &&
        getUserDetailsResponse.defaultWorkspace.id
      ) {
        toast({
          variant: 'default',
          title: 'Demo deleted successfully!',
          duration: 2000
        });
        // Refresh folder details
        if (id) {
          dispatch(
            getFolderDemoDetailsRequest(id, categoryType, session.access_token)
          );
        }
        dispatch(saveDeleteDemo(null as any));
      }
      if (deleteDemoError) {
        toast({
          variant: 'destructive',
          title: deleteDemoError,
          duration: 2000
        });
      }
    }

    if (
      (updateDemoNameCatagaryResponse || updateDemoNameCatagaryError) &&
      !updateDemoNameCatagaryloading
    ) {
      setShowMoveDemo({
        id: '',
        folderId: '',
        name: '',
        show: false,
      });
      setRemainDemo({
        id: '',
        name: '',
        show: false,
      });
      if (
        updateDemoNameCatagaryResponse &&
        !updateDemoNameCatagaryError &&
        session &&
        getUserDetailsResponse &&
        getUserDetailsResponse.defaultWorkspace &&
        getUserDetailsResponse.defaultWorkspace.id
      ) {
        toast({
          variant: 'default',
          title: 'Demo updated successfully!',
          duration: 2000
        });
        // Refresh folder details
        if (id) {
          dispatch(
            getFolderDemoDetailsRequest(id, categoryType, session.access_token)
          );
        }
        dispatch(saveUpdateDemoNameCatagary(null as any));
      }
      if (updateDemoNameCatagaryError) {
        toast({
          variant: 'destructive',
          title: updateDemoNameCatagaryError,
          duration: 2000
        });
      }
    }

    if (
      (moveDemoInFolderResponse || moveDemoInFolderError) &&
      !moveDemoInFolderLoading &&
      session &&
      getUserDetailsResponse &&
      getUserDetailsResponse.defaultWorkspace &&
      getUserDetailsResponse.defaultWorkspace.id
    ) {
      setMoveDemoInFolder({
        demoId: '',
        show: false,
      });

      if (moveDemoInFolderResponse && !moveDemoInFolderError) {
        // Check if the response contains the "already in folder" message
        if (
          moveDemoInFolderResponse.message === 'Demo is already in this folder'
        ) {
          toast({
            variant: 'destructive',
            title: 'Demo is already in this folder',
            description:
              'This demo has already been moved to the selected folder.',
              duration: 2000
          });
        } else {
          toast({
            variant: 'default',
            title: 'Demo moved to folder successfully!',
            duration: 2000
          });
        }
        // Refresh folder details
        if (id) {
          dispatch(
            getFolderDemoDetailsRequest(id, categoryType, session.access_token)
          );
        }
        dispatch(saveMoveDemoInFolder(null as any));
      }

      if (moveDemoInFolderError) {
        dispatch(setMoveDemoInFolderError(null as any));
        toast({
          variant: 'destructive',
          title: moveDemoInFolderError,
          duration: 2000
        });
      }
    }
  }, [
    deleteDemoResponse,
    deleteDemoError,
    deleteDemoloading,
    updateDemoNameCatagaryResponse,
    updateDemoNameCatagaryError,
    updateDemoNameCatagaryloading,
    moveDemoInFolderResponse,
    moveDemoInFolderError,
    moveDemoInFolderLoading,
    session,
    getUserDetailsResponse,
    toast,
    id,
    categoryType,
    dispatch,
  ]);



  useEffect(() => {
    if ((deleteDemoResponse || deleteDemoError) && !deleteDemoloading) {
      setDeleteDemo({
        id: '',
        showDeleteModal: false,
      });
      if (
        deleteDemoResponse &&
        !deleteDemoError &&
        session &&
        getUserDetailsResponse &&
        getUserDetailsResponse.defaultWorkspace &&
        getUserDetailsResponse.defaultWorkspace.id
      ) {
        toast({
          variant: 'default',
          title: 'Demo deleted successfully!',
          duration: 2000
        });
        dispatch(
          FetchDemoList(
            getUserDetailsResponse.defaultWorkspace.id,
            session.access_token
          )
        );
        dispatch(
          FetchPersonalDemoList(
            getUserDetailsResponse.defaultWorkspace.id,
            session.access_token,
            folderPagination.currentPage,
            folderPagination.perPage
          )
        );
        dispatch(saveDeleteDemo(null as any));
      }
      if (deleteDemoError) {
        toast({
          variant: 'destructive',
          title: deleteDemoError,
          duration: 2000
        });
      }
    }
  }, [
    folderDemoDetailsLoading,
    folderDemoDetailsError,
    folderDemoDetailsResponse,
  ]);

  const handleMoveDemo = () => {
    if (selectedFolder) {
      // Move to specific folder
      const newVal = {
        demoId: showMoveDemo.id,
        folderId: id,
        selectedFolderId: selectedFolder,
        demoCategoryType:
          selectedDestinationType === 'personal' ? 'personal' : 'shared',
      };
      dispatch(FetchMoveDemoDefaultToFolder(newVal, session.access_token));
      setShowMoveDemo({ id: '', folderId: '', name: '', show: false });
    }
  };

  const handleMoveToWorkspace = () => {
    if (selectedDestinationType === 'shared') {
      // Move to shared workspace (out of current folder)
      const newVal = {
        demoId: showMoveDemo.id,
        title: showMoveDemo.name,
        folderId: id, // Current folder ID
        demo_category_type: 'default',
        category: 'SHARED_WORKSPACE',
      };
      dispatch(
        FetchUpdateDemoReq(
          newVal,
          showMoveDemo.id,
          session.access_token
        )
      );
      dispatch(moveDemoOutOfFolder(newVal, session.access_token));
      setShowMoveDemo({ id: '', folderId: '', name: '', show: false });
    } else if (selectedDestinationType === 'personal') {
      // Move to personal workspace (out of current folder)
      const newVal = {
        demoId: showMoveDemo.id,
        folderId: id, // Current folder ID
        title: showMoveDemo.name,
        demo_category_type: 'default',
        category: 'PERSONAL',
      };
      dispatch(moveDemoOutOfFolder(newVal, session.access_token));
      setShowMoveDemo({ id: '', folderId: '', name: '', show: false });
    }
  };

  return folderDemoDetailsLoading ? (
    <div className={styles['loadercontainer']}>
      <span className={styles['loader']}></span>
    </div>
  ) : (
    <div className={styles['container']}>
      <Row>
        <Card className="demos">
          <div className="border rounded-t-lg mb-3">
            <div className="flex items-center justify-between w-full px-[10px] py-[10px] ">
              <div className="flex align-items-center gap-[20px] flex-row">
                <Button
                  variant="white"
                  className="!w-[100px]"
                  onClick={() => navigation('/personalworkspace')}
                >
                  Go Back
                </Button>
                <div>
                  <a
                    href="/personalworkspace"
                    className="text-[14px] text-gray-500 font-light hover:underline hover:text-gray-700 cursor-pointer"
                  >
                    All Demos{' '}
                  </a>

                  <span className="text-[14px] text-gray-500 font-light">
                    {' '}
                    /{' '}
                  </span>
                  <span className="text-[14px] text-gray-500 font-light">
                    {folderDemoDetailsResponse?.folder_name}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <Row>
            {folderDemoDetailsResponse &&
              folderDemoDetailsResponse.demos &&
              folderDemoDetailsResponse.demos.length > 0 ? (
              folderDemoDetailsResponse.demos.map((ele: any, index: any, demo: any,) => (
                // <Col sm="3" key={ele.id || index} className="mb-3">
                //   <Card className="shadow-md bg-white border-0 cursor-pointer">
                //     <div
                //       className="img"
                //       onClick={() => handleOpenPrview(ele.id)}
                //     >
                //       {ele.thumbnail_url ? (
                //         <Image src={ele.thumbnail_url} />
                //       ) : (
                //         <div style={{ width: '100%', height: '100%' }} />
                //       )}
                //     </div>
                //     <div className="main border-t border-t-[#dee2e6]">
                //       <div className="min-w-0 me-2">
                //         <H5
                //           className="truncate text-sm mb-0 text-xs font-semibold text-gray-900 mb-1 cursor-pointer" 
                //           onClick={() => handleOpenPrview(ele.id)}
                //         >
                //           {ele.title}
                //         </H5>
                //       </div>
                //       <div className="d-flex flex-row align-items-center justify-between">
                //         <div className="d-flex flex-row align-items-center gap-3">
                //           <H6 className="text-xs font-normal">
                //             {ele.step_number} Steps
                //           </H6>
                //           <H6 className="text-xs font-normal">
                //             {DateUtils.formatDate(ele.created_at)}
                //           </H6>
                //         </div>
                //         {role !== 'Viewer' && (
                //           <Dropdown onClick={(e) => e.stopPropagation()}>
                //             <Dropdown.Toggle
                //               variant="success"
                //               id="dropdown-basic"
                //             >
                //               <Image
                //                 src="../assets/icons/Menu.svg"
                //                 className="w-[16px]"
                //                 alt="menu"
                //               />
                //             </Dropdown.Toggle>
                //             <Dropdown.Menu>
                //               <Dropdown.Item
                //                 onClick={() =>
                //                   setRemainDemo({
                //                     id: ele.id,
                //                     name: ele.title,
                //                     show: true,
                //                   })
                //                 }
                //               >
                //                 <Image
                //                   src="../assets/icons/Frame (7).svg"
                //                   alt="rename"
                //                 />
                //                 Rename
                //               </Dropdown.Item>
                //               <Dropdown.Item
                //                 onClick={() =>
                //                   setShowMoveDemo({
                //                     id: ele.id,
                //                     folderId: ele.folder_id || '',
                //                     name: ele.title,
                //                     show: true,
                //                   })
                //                 }
                //               >
                //                 <Image
                //                   src="../assets/icons/Frame (8).svg"
                //                   alt="move"
                //                 />
                //                 Move To
                //               </Dropdown.Item>
                //               <Dropdown.Item
                //                 onClick={() =>
                //                   setDeleteDemo({
                //                     id: ele.id,
                //                     showDeleteModal: true,
                //                   })
                //                 }
                //               >
                //                 <Image
                //                   src="../assets/icons/Frame (9).svg"
                //                   alt="delete"
                //                 />
                //                 Delete
                //               </Dropdown.Item>
                //             </Dropdown.Menu>
                //           </Dropdown>
                //         )}
                //       </div>
                //     </div>
                //   </Card>
                // </Col>
                <Col sm="4" className="mb-3" key={ele.id || index}>
                  <Card
                    className="shadow-md bg-white border-0 cursor-pointer"
                    onClick={() => handleOpenPrview(ele.id)}
                  >
                    <div className="img">
                      {ele.thumbnail_url ? (
                        <Image src={ele.thumbnail_url} />
                      ) : (
                        <div
                          style={{ width: '100%', height: '100%' }}
                        />
                      )}
                    </div>
                    <div className="main border-t border-t-[#dee2e6]" style={{ padding: '10px' }}>
                      <div className="min-w-0 me-2">
                        <H5 className="truncate text-sm mb-0 text-xs font-semibold text-gray-900 mb-1 cursor-pointer">
                          {ele.title}
                        </H5>
                      </div>
                      <div className="d-flex flex-row align-items-center justify-between">
                        <div className="d-flex flex-row align-items-center justify-content-between w-full mb-2 mt-2">
                          <H6 className="font-semibold !text-gray-400 mb-0 d-flex align-items-center text-[11px] me-4">
                            <FaEye className="me-1" />{' '}
                            {ele.views || 0} Views
                          </H6>
                          <H6 className="font-semibold !text-gray-400 mb-0 align-items-center d-flex text-[11px]">
                            <RiListOrdered2 className="me-1" />{' '}
                            {folderDemoDetailsResponse?.demo_step_count || 0} Steps
                          </H6>
                        </div>
                      </div>
                      <div className="d-flex justify-content-between">
                        <H6 className="font-normal text-gray-500 mb-0 text-[10px]">
                          Created on {DateUtils.formatDate(ele.created_at)}
                        </H6>
                        {role !== 'Viewer' && (
                          <Dropdown onClick={e => e.stopPropagation()}>
                            <Dropdown.Toggle
                              as="span"
                              id="dropdown-basic"
                              style={{
                                background: 'none',
                                border: 'none',
                                boxShadow: 'none',
                                padding: 0,
                                cursor: 'pointer',
                                minWidth: 0,
                                minHeight: 0,
                                lineHeight: 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}
                            >
                              <Image
                                src="../assets/icons/Menu.svg"
                                className="w-[16px]"
                                style={{ filter: 'none' }}
                              />
                            </Dropdown.Toggle>
                            <Dropdown.Menu className="py-2">
                              <Dropdown.Item
                                className="flex items-center gap-2 px-3 py-2 text-sm"
                                onClick={() =>
                                  setRemainDemo({
                                    id: ele.id,
                                    name: ele.title,
                                    show: true,
                                  })
                                }
                              >
                                <Image src="../assets/icons/Frame (7).svg" className="w-4 h-4" />
                                <span>Rename</span>
                              </Dropdown.Item>
                              <Dropdown.Item
                                className="flex items-center gap-2 px-3 py-2 text-sm"
                                onClick={() =>
                                  setShowMoveDemo({
                                    id: ele.id,
                                    folderId:
                                      ele.folder_id || '',
                                    name: ele.title,
                                    show: true,
                                  })
                                }
                              >
                                <Image src="../assets/icons/Frame (8).svg" className="w-4 h-4" />
                                <span>Move To</span>
                              </Dropdown.Item>
                              <Dropdown.Item
                                className="flex items-center gap-2 px-3 py-2 text-sm"
                                onClick={() =>
                                  setDeleteDemo({
                                    id: ele.id,
                                    showDeleteModal: true,
                                  })
                                }
                              >
                                <Image src="../assets/icons/Frame (9).svg" className="w-4 h-4" />
                                <span>Delete</span>
                              </Dropdown.Item>
                            </Dropdown.Menu>
                          </Dropdown>
                        )}
                      </div>
                    </div>
                  </Card>
                </Col>
              ))
            ) : (
              <BlankData />
            )}
          </Row>
        </Card>
      </Row>

      {/* Move Demo to Folder Modal */}
      <Dialog
        open={moveDemoInFolder.show}
        onOpenChange={() => {
          setMoveDemoInFolder({
            demoId: '',
            show: false,
          });
          setSelectedFolder(null);
        }}
      >
        <DialogContent>
          <Formik
            initialValues={{
              folderName: remainDemo.name || '',
            }}
            validationSchema={demospaceSchema}
            onSubmit={(values) => {
              //
            }}
          >
            {({
              values,
              errors,
              touched,
              dirty,
              isSubmitting,
              setFieldTouched,
              handleChange,
              handleSubmit,
            }) => {
              return (
                <Form onSubmit={handleSubmit}>
                  <DialogHeader>
                    <DialogTitle>Move Demo In Folder</DialogTitle>
                  </DialogHeader>
                  <div className="mt-4 mb-4 flex flex-row flex-wrap justify-between gap-3">
                    {folderListResponse &&
                      folderListResponse.folders &&
                      folderListResponse.folders.length > 0 &&
                      folderListResponse.folders
                        .filter((ele: any) => ele.category === 'PERSONAL')
                        .map((folder: any) => (
                          <div
                            className="flex flex-row gap-3 align-items-center flex-1 mb-3 cursor-pointer"
                            key={folder.id}
                            onClick={() => setSelectedFolder(folder.id)}
                          >
                            <span
                              className={`${selectedFolder === folder.id
                                ? 'bg-blue-100'
                                : 'bg-[#ff6d001a]'
                                } p-3 rounded-xl`}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="24"
                                height="24"
                                viewBox="0 0 24 24"
                                fill="none"
                              >
                                <path
                                  d="M4 20C3.45 20 2.97933 19.8043 2.588 19.413C2.19667 19.0217 2.00067 18.5507 2 18V6C2 5.45 2.196 4.97933 2.588 4.588C2.98 4.19667 3.45067 4.00067 4 4H10L12 6H20C20.55 6 21.021 6.196 21.413 6.588C21.805 6.98 22.0007 7.45067 22 8V18C22 18.55 21.8043 19.021 21.413 19.413C21.0217 19.805 20.5507 20.0007 20 20H4ZM4 18H20V8H11.175L9.175 6H4V18Z"
                                  fill="#FF6D00"
                                />
                              </svg>
                            </span>
                            <H4
                              className={`${selectedFolder === folder.id
                                ? 'text-[#FF6D00]'
                                : 'text-[#19212A]'
                                } font-medium text-base`}
                            >
                              {folder.folder_name}
                            </H4>
                          </div>
                        ))}
                  </div>
                  <DialogFooter className="flex gap-2 !justify-center">
                    <DialogClose asChild>
                      <Button
                        variant="white"
                        className="!w-[120px]"
                        type="button"
                        onClick={() => {
                          setMoveDemoInFolder({
                            demoId: '',
                            show: false,
                          });
                        }}
                      >
                        Cancel
                      </Button>
                    </DialogClose>
                    <Button
                      variant="primary"
                      className="!w-[180px]"
                      type="submit"
                      loading={moveDemoInFolderLoading}
                      disabled={!selectedFolder}
                      onClick={() => {
                        const newVal = {
                          demoId: moveDemoInFolder.demoId,
                          folderId: selectedFolder,
                          demoCategoryType: 'personal',
                        };
                        dispatch(
                          FetchMoveDemoInFolder(newVal, session.access_token)
                        );
                      }}
                    >
                      Move Demo
                    </Button>
                  </DialogFooter>
                </Form>
              );
            }}
          </Formik>
        </DialogContent>
      </Dialog>

      {/* Move Demo to Workspace Modal */}
      <Dialog
        open={showMoveDemo.show}
        onOpenChange={() => {
          setShowMoveDemo({ id: '', folderId: '', name: '', show: false });
          setMoveModalStep('destination');
          setSelectedDestinationType(null);
          setSelectedFolder(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="d-flex align-items-center gap-2">
              {moveModalStep === 'folders' && (
                <button
                  onClick={() => {
                    setMoveModalStep('destination');
                    setSelectedFolder(null);
                  }}
                  className="btn btn-link p-0 border-0"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M15 18L9 12L15 6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              )}
              Move {showMoveDemo.name}
              {moveModalStep === 'folders' &&
                selectedDestinationType === 'personal' && (
                  <span className="text-sm text-gray-500">
                    - Folders in Personal:
                  </span>
                )}
              {moveModalStep === 'folders' &&
                selectedDestinationType === 'shared' && (
                  <span className="text-sm text-gray-500">
                    - Folders in Shared:
                  </span>
                )}
            </DialogTitle>
            <DialogDescription>
              {moveModalStep === 'destination' &&
                'Choose where to move your demo'}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 mb-4">
            {moveModalStep === 'destination' && (
              <>
                <H6 className="mb-3 font-medium">Choose destination:</H6>

                {/* Shared with team option */}
                <div
                  className={`d-flex align-items-center justify-between p-3 border rounded mb-3 cursor-pointer ${selectedDestinationType === 'shared'
                    ? 'border-primary bg-light'
                    : 'border-gray-300'
                    }`}
                  onClick={() => {
                    setSelectedDestinationType('shared')
                  }}
                >
                  <div className="d-flex align-items-center gap-3">
                    <div className="bg-primary bg-opacity-10 p-2 rounded">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                        <path
                          d="M9 11C11.2091 11 13 9.20914 13 7C13 4.79086 11.2091 3 9 3C6.79086 3 5 4.79086 5 7C5 9.20914 6.79086 11 9 11Z"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                        <path
                          d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                        <path
                          d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                      </svg>
                    </div>
                    <div>
                      <H6 className="mb-0 font-medium">Shared with team</H6>
                      <small className="text-muted">
                        Accessible by all team members
                      </small>
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    {selectedDestinationType === 'shared' && (
                      <div
                        className="bg-primary rounded-circle d-flex align-items-center justify-content-center"
                        style={{ width: '20px', height: '20px' }}
                      >
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="white"
                        >
                          <path
                            d="M20 6L9 17L4 12"
                            stroke="white"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    )}
                    <div
                      className="cursor-pointer hover:bg-slate-300 p-2 rounded"
                      onClick={() => {
                        setMoveModalStep('folders');
                        setSelectedFolder(null);
                      }}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M9 18L15 12L9 6"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Personal option */}
                <div
                  className={`d-flex align-items-center justify-between p-3 border rounded mb-3 cursor-pointer ${selectedDestinationType === 'personal'
                    ? 'border-primary bg-light'
                    : 'border-gray-300'
                    }`}
                  onClick={() => {
                    setSelectedDestinationType('personal')
                  }
                  }
                >
                  <div className="d-flex align-items-center gap-3">
                    <div className="bg-secondary bg-opacity-10 p-2 rounded">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                        <path
                          d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                      </svg>
                    </div>
                    <div>
                      <H6 className="mb-0 font-medium">Personal</H6>
                      <small className="text-muted">Only visible to you</small>
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    {selectedDestinationType === 'personal' && (
                      <div
                        className="bg-primary rounded-circle d-flex align-items-center justify-content-center"
                        style={{ width: '20px', height: '20px' }}
                      >
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="white"
                        >
                          <path
                            d="M20 6L9 17L4 12"
                            stroke="white"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    )}
                    <div
                      className="cursor-pointer hover:bg-slate-300 p-2 rounded"
                      onClick={() => {
                        setMoveModalStep('folders');
                        setSelectedFolder(null);
                      }}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M9 18L15 12L9 6"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Show recent folders section */}
                {selectedDestinationType && (
                  <div className="mt-4">
                    <H6 className="mb-3 font-medium">Recent folders:</H6>

                    {/* Show folders based on selected destination type */}
                    {folderListResponse?.folders
                      ?.filter((folder: any) =>
                        selectedDestinationType === 'personal'
                          ? folder.category === 'PERSONAL'
                          : folder.category === 'SHARED_WORKSPACE'
                      )
                      .slice(0, 2) // Show only 2 recent folders
                      .map((folder: any,) => (
                        <div
                          key={folder.id}
                          className={`d-flex align-items-center justify-between p-3 border rounded mb-2 cursor-pointer ${selectedFolder === folder.id
                            ? 'border-primary bg-light'
                            : 'border-gray-300'
                            }`}
                          onClick={() => setSelectedFolder(folder.id)}
                        >
                          <div className="d-flex align-items-center gap-3">
                            <svg
                              width="20"
                              height="20"
                              viewBox="0 0 24 24"
                              fill="none"
                            >
                              <path
                                d="M4 20C3.45 20 2.97933 19.8043 2.588 19.413C2.19667 19.0217 2.00067 18.5507 2 18V6C2 5.45 2.196 4.97933 2.588 4.588C2.98 4.19667 3.45067 4.00067 4 4H10L12 6H20C20.55 6 21.021 6.196 21.413 6.588C21.805 6.98 22.0007 7.45067 22 8V18C22 18.55 21.8043 19.021 21.413 19.413C21.0217 19.805 20.5507 20.0007 20 20H4ZM4 18H20V8H11.175L9.175 6H4V18Z"
                                fill="#FF6D00"
                              />
                            </svg>
                            <span className="font-medium">
                              {folder.folder_name}
                            </span>
                          </div>
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            <path
                              d="M9 18L15 12L9 6"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>
                      ))}
                  </div>
                )}
              </>
            )}

            {moveModalStep === 'folders' && (
              <>
                {/* Show all folders for the selected destination type */}
                <div className="mt-4">
                  {folderListResponse?.folders
                    ?.filter((folder: any) =>
                      selectedDestinationType === 'personal'
                        ? folder.category === 'PERSONAL'
                        : folder.category === 'SHARED_WORKSPACE'
                    )
                    .map((folder: any) => (
                      <div
                        key={folder.id}
                        className={`d-flex align-items-center justify-between p-3 border rounded mb-2 cursor-pointer ${selectedFolder === folder.id
                          ? 'border-primary bg-light'
                          : 'border-gray-300'
                          }`}
                        onClick={() => setSelectedFolder(folder.id)}
                      >
                        <div className="d-flex align-items-center gap-3">
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            <path
                              d="M4 20C3.45 20 2.97933 19.8043 2.588 19.413C2.19667 19.0217 2.00067 18.5507 2 18V6C2 5.45 2.196 4.97933 2.588 4.588C2.98 4.19667 3.45067 4.00067 4 4H10L12 6H20C20.55 6 21.021 6.196 21.413 6.588C21.805 6.98 22.0007 7.45067 22 8V18C22 18.55 21.8043 19.021 21.413 19.413C21.0217 19.805 20.5507 20.0007 20 20H4ZM4 18H20V8H11.175L9.175 6H4V18Z"
                              fill="#FF6D00"
                            />
                          </svg>
                          <div>
                            <div className="font-medium">
                              {folder.folder_name}
                            </div>
                            <small className="text-muted">
                              {folder.demo_count || 0} demos
                            </small>
                          </div>
                        </div>
                        {selectedFolder === folder.id && (
                          <div
                            className="bg-primary rounded-circle d-flex align-items-center justify-content-center"
                            style={{ width: '20px', height: '20px' }}
                          >
                            <svg
                              width="12"
                              height="12"
                              viewBox="0 0 24 24"
                              fill="white"
                            >
                              <path
                                d="M20 6L9 17L4 12"
                                stroke="white"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              </>
            )}
          </div>

          <DialogFooter className="d-flex justify-between align-items-center">
            <div className="d-flex gap-2">
              <Button
                variant="white"
                className="!w-[100px]"
                onClick={() => {
                  setShowMoveDemo({
                    id: '',
                    folderId: '',
                    name: '',
                    show: false,
                  });
                  setMoveModalStep('destination');
                  setSelectedDestinationType(null);
                  setSelectedFolder(null);
                }}
              >
                Cancel
              </Button>

              <Button
                variant="primary"
                className="!w-[120px]"
                loading={
                  updateDemoNameCatagaryloading || moveDemoInFolderLoading
                }
                disabled={
                  moveModalStep === 'destination'
                    ? !selectedDestinationType
                    : moveModalStep === 'folders'
                      ? !selectedFolder
                      : false
                }
                onClick={() => {
                  if (moveModalStep === 'destination') {
                    if (selectedDestinationType && selectedFolder) {
                      // If user selected a folder from recent folders, proceed with move
                      handleMoveDemo();
                    } else if (selectedDestinationType) {
                      // If user just selected destination type, show folders
                      handleMoveToWorkspace();
                    }
                  } else if (moveModalStep === 'folders' && selectedFolder) {
                    // User selected a specific folder, proceed with move
                    handleMoveDemo();
                  } else if (selectedDestinationType && !selectedFolder) {
                    // User wants to move to workspace (not specific folder)
                    handleMoveToWorkspace();
                  }
                }}
              >
                {moveModalStep === 'destination' && selectedDestinationType
                  ? 'Move Demo'
                  : moveModalStep === 'destination' && selectedFolder
                    ? 'Move Demo'
                    : moveModalStep === 'destination' &&
                      selectedDestinationType &&
                      !selectedFolder
                      ? 'Move Demo'
                      : moveModalStep === 'folders'
                        ? 'Move Demo'
                        : 'Next'}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rename demo */}
      <Dialog
        open={remainDemo.show}
        onOpenChange={() => {
          setRemainDemo({
            id: '',
            name: '',
            show: false,
          });
        }}
      >
        <DialogContent>
          <Formik
            initialValues={{
              folderName: remainDemo.name || '',
            }}
            validationSchema={demospaceSchema}
            onSubmit={(values) => {
              //
            }}
          >
            {({
              values,
              errors,
              touched,
              dirty,
              isSubmitting,
              setFieldTouched,
              handleChange,
              handleSubmit,
            }) => {
              return (
                <Form onSubmit={handleSubmit}>
                  <DialogHeader>
                    <DialogTitle>Rename Demo</DialogTitle>
                  </DialogHeader>
                  <div className="grid w-full mt-4 mb-4">
                    <div>
                      <label
                        htmlFor="name"
                        className="text-base text-[#19212A] font-medium mb-2"
                      >
                        Demo Name
                      </label>
                      <Field
                        name="folderName"
                        render={() => (
                          <TextInput
                            type="text"
                            placeholder="Enter name of your demo"
                            value={values.folderName}
                            onChange={handleChange('folderName')}
                            onBlur={() => setFieldTouched('folderName')}
                            isValid={touched.folderName && !errors.folderName}
                            isInvalid={!!errors.folderName}
                            errorMsg={
                              (touched.folderName && errors.folderName) || ''
                            }
                          />
                        )}
                      />
                    </div>
                  </div>
                  <DialogFooter className="flex gap-2 !justify-center">
                    <DialogClose asChild>
                      <Button
                        variant="white"
                        className="!w-[120px]"
                        type="button"
                        onClick={() => {
                          setRemainDemo({
                            id: '',
                            name: '',
                            show: false,
                          });
                        }}
                      >
                        Cancel
                      </Button>
                    </DialogClose>
                    <Button
                      variant="primary"
                      className="!w-[180px]"
                      type="submit"
                      disabled={!values.folderName}
                      loading={updateDemoNameCatagaryloading}
                      onClick={() => {
                        const newVal = {
                          title: values.folderName,
                          category: 'SHARED_WORKSPACE',
                        };
                        dispatch(
                          FetchUpdateDemoReq(
                            newVal,
                            remainDemo.id,
                            session.access_token
                          )
                        );
                      }}
                    >
                      Update Demo
                    </Button>
                  </DialogFooter>
                </Form>
              );
            }}
          </Formik>
        </DialogContent>
      </Dialog>

      {/* Delete Demo Modal */}
      <Dialog
        open={deleteDemo.showDeleteModal}
        onOpenChange={() =>
          setDeleteDemo({
            id: '',
            showDeleteModal: false,
          })
        }
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-center d-flex flex-col justify-center align-items-center gap-2">
              <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke-width="1.5"
                  stroke="currentColor"
                  aria-hidden="true"
                  data-slot="icon"
                  className="h-6 w-6 text-red-600"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
                  ></path>
                </svg>
              </div>
              Confirmation
            </DialogTitle>
            <DialogDescription className="text-center p-4">
              Are you sure you want to delete this demo? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex gap-2 !justify-center">
            <DialogClose asChild>
              <Button
                variant="white"
                className="!w-[120px]"
                type="button"
                onClick={() =>
                  setDeleteDemo({
                    id: '',
                    showDeleteModal: false,
                  })
                }
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              variant="denger"
              className="!w-[170px]"
              type="submit"
              onClick={handleDeleteDemo}
              loading={deleteDemoloading}
            >
              Delete Demo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default FolderDetails;

function BlankData() {

  const [showSteps, setShowSteps] = useState(false);

  const handleShowStepsToggle = () => {
    // Toggle visibility
    setShowSteps((prev) => {
      const newValue = !prev;

      // After setting to "true", scroll into view
      if (newValue) {
        // Delay scroll to allow DOM to render the div
        setTimeout(() => {
          const target = document.getElementById('stepsDiv');
          if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
          }
        }, 100); // 100ms delay is usually enough
      }

      return newValue;
    });
  };


  const handleNavigate = () => {
    window.open(
      'https://chromewebstore.google.com/detail/happydemoio/hglolikmflgadmkaheflokcchfkfafde',
      '_blank'
    );
  };



  return (
    <div>
      <div className="ps-[7px] pe-[7px] mt-[35px] mb-[35px]">
        <div
          className="p-6 gap-2 d-flex align-items-center bg-[#f5f3ff] shadow-md rounded-xl"
          style={{
            background:
              'linear-gradient(181deg, rgba(157, 78, 221, 0.05) 0.78%, rgba(157, 78, 221, 0.01) 99.38%)',
          }}
        >
          <Image
            src="../assets/icons/create.jpeg"
            className="rounded-xl h-[150px]"
          />
          <div className="ms-5">
            <H1 className="text-xl font-bold mb-1">Create a new demo</H1>
            <p className="text-[#676767] text-sm font-normal mb-0">
              Create elegant interactive product demos in minutes. Close more
              deals, drive product adoption and accelerate time-to-value.
            </p>
            <button
              className={
                'bg-[#ff6f00] text-white px-6 py-2 rounded !hover:[#ea580c] text-xs font-semibold mt-3'
              }
              onClick={handleShowStepsToggle}
            >
              Create from extension
            </button>
          </div>
        </div>
      </div>
      {showSteps && (
        <div
          className="step mt-4 ps-[7px] pe-[7px] mt-[35px] mb-[35px]"
          id="stepsDiv"
        >
          <div
            className="p-6 gap-2 d-flex align-items-center bg-[#f5f3ff] shadow-md rounded-xl"
            style={{
              background:
                'linear-gradient(175deg, rgba(255, 109, 0, 0.01) 7.85%, rgba(255, 109, 0, 0.1) 124.51%)',
            }}
          >
            <div className="relative w-full">
              <div className="flex flex-col items-center justify-center text-center px-6 py-4">
                <div className="bg-[#ff6f00] w-[50px] h-[50px] mb-3 rounded-[50%] text-[#fff] d-flex align-items-center">
                  <FaRocket className="text-md text-center m-auto" />
                </div>
                <h2 className="text-2xl font-bold text-black mb-2 text-xl font-semibold text-gray-900 mb-0">
                  How to Create Your Demo
                </h2>
                <p className="text-gray-700 text-base max-w-md text-[#676767] text-xs font-normal mb-2">
                  Follow these simple steps to record your first demo
                </p>

                <Row className="mt-6 d-flex flex-wrap">
                  {[
                    {
                      number: 1,
                      icon: <RiEarthFill className="text-lg text-[#ff6f00]" />,
                      title: "Navigate to Website",
                      desc: "Open the website or application you want to create a demo for in your browser.",
                    },
                    {
                      number: 2,
                      icon: <IoExtensionPuzzle className="text-lg text-[#ff6f00]" />,
                      title: "Find Extension Icon",
                      desc: "Look for our extension icon in the top-right corner of your browser toolbar.",
                    },
                    {
                      number: 3,
                      icon: <GiArrowCursor className="text-lg text-[#ff6f00]" />,
                      title: "Click on Icon",
                      desc: "Click the extension icon to open the extension menu and access recording options.",
                    },
                    {
                      number: 4,
                      icon: <FaRecordVinyl className="text-lg text-[#ff6f00]" />,
                      title: "Start Recording",
                      desc: "Choose “Start Recording Demos” from the menu to begin capturing your demo.",
                    },
                    {
                      number: 5,
                      icon: <FaCircleStop className="text-lg text-[#ff6f00]" />,
                      title: "Stop Recording",
                      desc: "Once done, click stop recording. Your demo will be ready in our dashboard.",
                    },
                    {
                      number: <FaCheck />,
                      icon: <LuCircleDashed className="text-lg text-[#26d726]" />,
                      title: "Demo Ready!",
                      desc: "Your interactive demo is now ready to share and showcase to your audience.",
                    },
                  ].map((item, idx, arr) => {
                    const isLast = idx === arr.length - 1;
                    return (
                      <Col sm="4" key={idx} className="d-flex mb-3">
                        <div
                          className={`p-3 rounded-[10px] text-left d-flex flex-column h-100 w-100 shadow-sm ${isLast
                            ? 'bg-[#e6fbee] border !border-[#3be33b]'
                            : 'bg-white border-transparent'
                            }`}
                        >
                          <div className="d-flex align-items-center gap-2 mb-3">
                            <div
                              className={`font-semibold text-xs w-[30px] h-[30px] rounded-[50%] text-[#fff] d-flex align-items-center justify-content-center ${isLast
                                ? 'bg-[#13b213] text-white'
                                : 'bg-[#ff6f00] text-white'
                                }`}
                            >
                              {item.number}
                            </div>
                            <div className="d-flex align-items-center gap-2">
                              {item.icon}
                            </div>
                          </div>
                          <h3 className="font-semibold mb-2 text-sm">{item.title}</h3>
                          <p className="text-gray-700 text-xs font-normal mb-0">
                            {item.desc}
                          </p>
                        </div>
                      </Col>
                    );
                  })}
                </Row>

                <div className='d-flex align-items-center gap-3 bg-[#fff] border-2 w-full justify-content-between border-dashed mt-2 border-[#fed7aa] p-3 rounded-[8px]'>
                  <div className='d-flex align-items-center gap-3'>
                    <div className="bg-[#feecd4] w-[40px] h-[40px] rounded-[50%] text-[#ff6f00] d-flex align-items-center">
                      <FaRocket className="text-md text-center m-auto" />
                    </div>
                    <div className='text-left'>
                      <h2 className="font-semibold mb-0 text-sm">
                        Pro Tip
                      </h2>
                      <p className="text-gray-700 text-xs font-normal mb-0">
                        Record multiple short demos for different features to keep your audience engaged!
                      </p>
                    </div>
                  </div>
                  <button onClick={handleNavigate} className="bg-orange-500 text-white px-6 py-2 rounded hover:bg-orange-600 text-xs font-semibold">
                    Get Started
                  </button>
                </div>



              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
