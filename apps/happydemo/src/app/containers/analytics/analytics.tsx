import {
  Card,
  Col,
  H1,
  H2,
  H6,
  Image,
  P,
  Row,
  Table,
  ViewContainer,
  WrapperContainer,
} from '@hd/ui-components';
import styles from './analytics.module.scss';

import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from '@headlessui/react';
import { CheckIcon, ChevronUpDownIcon } from '@heroicons/react/20/solid';
import {
  faChevronLeft,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { useAuth } from '../auth-scree/auth-provider/AuthProvider';
import {
  FetchGetAnalytics,
  FetchGetAnalyticsTableData,
  FetchGetGraphData,
} from '../../store/account/actions';
import { Component } from './chart';

export interface AnalyticsProps {}
const people = [
  { id: 1, name: '7 days' },
  { id: 2, name: '30 days' },
  { id: 3, name: '3 months' },
  { id: 4, name: '6 months' },
  { id: 5, name: '12 months' },
];
export function Analytics(props: AnalyticsProps) {
  const [selected, setSelected] = useState(people[2]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pageSize] = useState(5);
  const { session, logout } = useAuth();
  const dispatch = useAppDispatch();
  const getAnalyticsError = useAppSelector(
    (state) => state.accountReducer.getAnalyticsError
  );
  const getAnalyticsResponse = useAppSelector(
    (state) => state.accountReducer.getAnalyticsResponse
  );
  const getAnalyticsLoading = useAppSelector(
    (state) => state.accountReducer.getAnalyticsLoading
  );
  const getUserDetailsResponse = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );
  const getAnalyticsTableDataResponse = useAppSelector(
    (state) => state.accountReducer.getAnalyticsTableDataResponse
  );
  const getAnalyticsTableDataLoading = useAppSelector(
    (state) => state.accountReducer.getAnalyticsTableDataLoading
  );
  const getAnalyticsTableDataError = useAppSelector(
    (state) => state.accountReducer.getAnalyticsTableDataError
  );
  const getGraphDataResponse = useAppSelector(
    (state) => state.accountReducer.getGraphDataResponse
  );
  const getGraphDataLoading = useAppSelector(
    (state) => state.accountReducer.getGraphDataLoading
  );
  const getGraphDataError = useAppSelector(
    (state) => state.accountReducer.getGraphDataError
  );

  useEffect(() => {}, [
    getAnalyticsLoading,
    getAnalyticsError,
    getAnalyticsResponse,
    getUserDetailsResponse,
    getAnalyticsTableDataResponse,
    getAnalyticsTableDataLoading,
    getAnalyticsTableDataError,
    getGraphDataResponse,
    getGraphDataLoading,
    getGraphDataError,
  ]);
  if (
    !getAnalyticsLoading &&
    !getAnalyticsError &&
    !getAnalyticsResponse &&
    getUserDetailsResponse &&
    getUserDetailsResponse.defaultWorkspace &&
    getUserDetailsResponse.defaultWorkspace.id
  ) {
    dispatch(
      FetchGetAnalytics(
        getUserDetailsResponse.defaultWorkspace.id,
        session.access_token
      )
    );
  }

  const getFirstDayOfMonth = () => {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth(), 1)
      .toISOString()
      .split('T')[0];
  };

  const getLastDayOfMonth = () => {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth() + 1, 0)
      .toISOString()
      .split('T')[0];
  };

  const getDateRange = (period: string) => {
    const today = new Date();
    const endDate = today.toISOString().split('T')[0];
    const startDate = new Date();

    switch (period) {
      case '7 days':
        startDate.setDate(today.getDate() - 7);
        break;
      case '30 days':
        startDate.setDate(today.getDate() - 30);
        break;
      case '3 months':
        startDate.setMonth(today.getMonth() - 3);
        break;
      case '6 months':
        startDate.setMonth(today.getMonth() - 6);
        break;
      case '12 months':
        startDate.setMonth(today.getMonth() - 12);
        break;
      default:
        startDate.setMonth(today.getMonth() - 3); // default to 3 months
    }

    return {
      startDate: startDate.toISOString().split('T')[0],
      endDate,
    };
  };

  if (
    !getGraphDataLoading &&
    !getGraphDataError &&
    !getGraphDataResponse &&
    getUserDetailsResponse?.defaultWorkspace?.id
  ) {
    const { startDate, endDate } = getDateRange(selected.name);
    dispatch(
      FetchGetGraphData(
        getUserDetailsResponse.defaultWorkspace.id,
        startDate,
        endDate,
        session.access_token
      )
    );
  }

  const fetchTableData = (page: number) => {
    if (getUserDetailsResponse?.defaultWorkspace?.id) {
      dispatch(
        FetchGetAnalyticsTableData(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          page,
          pageSize
        )
      );
    }
  };

  const didFetchAnalyticsRun = useRef(false);

  useEffect(() => {
    if (
      session &&
      getUserDetailsResponse?.defaultWorkspace?.id &&
      !getAnalyticsResponse &&
      !didFetchAnalyticsRun.current
    ) {
      didFetchAnalyticsRun.current = true;

      dispatch(
        FetchGetAnalytics(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token
        )
      );

      fetchTableData(1);
    }
  }, [
    session,
    getUserDetailsResponse,
    getAnalyticsResponse,
    dispatch,
    fetchTableData,
  ]);

  useEffect(() => {
    if (getAnalyticsTableDataResponse?.totalPages) {
      setTotalPages(getAnalyticsTableDataResponse.totalPages);
      setCurrentPage(getAnalyticsTableDataResponse.currentPage);
    }
  }, [getAnalyticsTableDataResponse]);

  const handlePageChange = (page: number) => {
    if (page !== currentPage && page > 0 && page <= totalPages) {
      setCurrentPage(page);
      fetchTableData(page);
    }
  };

  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 3;

    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }

    return pageNumbers;
  };

  const renderPagination = () => {
    return (
      <div className={styles['pagination-controls']}>
        <div className={styles['pagination-buttons']}>
          <button
            className={styles['pagination-button']}
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1 || getAnalyticsTableDataLoading}
          >
            <FontAwesomeIcon icon={faChevronLeft} />
          </button>
          {getPageNumbers().map((page) => (
            <button
              key={page}
              className={`${styles['pagination-button']} ${
                page === currentPage ? styles['active'] : ''
              }`}
              onClick={() => handlePageChange(page)}
              disabled={getAnalyticsTableDataLoading}
            >
              {page}
            </button>
          ))}
          <button
            className={styles['pagination-button']}
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={
              currentPage === totalPages || getAnalyticsTableDataLoading
            }
          >
            <FontAwesomeIcon icon={faChevronRight} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className={styles['container']}>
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
      <ViewContainer className={styles['settingContainer']}>
        <WrapperContainer>
          <div className="row">
            <div id="choose-plan" className="subdiv mt-2 mb-4 col-sm-12">
              <h2 className="text-xl font-semibold">Analytics</h2>
              <p className="text-[#676767] text-xs font-normal mb-2">
                Track demo performance and manage analytics, engagement, and
                workspace insights in one place
              </p>
            </div>
          </div>

          <Card className="!bg-transparent">
            <Row className="mb-3">
              <div className="d-flex flex-row align-items-center justify-content-between">
                <H2 className={'text-md font-semibold text-gray-900 mb-0'}>
                  Stats
                </H2>
              </div>
            </Row>
            <Row>
              <Col sm="4">
                <Card className="shadow-sm rounded-xl">
                  <div className="flexDiv font-semibold">
                    <H6>Views</H6>
                    <Image src="../assets/icons/eye.svg" />
                  </div>
                  <H1>
                    {getAnalyticsResponse && getAnalyticsResponse.totalViews
                      ? getAnalyticsResponse.totalViews
                      : 0}
                  </H1>
                </Card>
              </Col>
              <Col sm="4">
                <Card className="shadow-sm rounded-xl">
                  <div className="flexDiv font-semibold">
                    <H6>Engagement</H6>
                    <Image src="../assets/icons/people.svg" />
                  </div>
                  <H1>
                    {getAnalyticsResponse &&
                    getAnalyticsResponse.engagementPercentage
                      ? getAnalyticsResponse.engagementPercentage
                      : 0}
                    %
                  </H1>
                </Card>
              </Col>
              <Col sm="4">
                <Card className="shadow-sm rounded-xl">
                  <div className="flexDiv font-semibold">
                    <H6>Completion Rate</H6>
                    <Image src="../assets/icons/diagram.svg" />
                  </div>
                  <H1>
                    {getAnalyticsResponse &&
                    getAnalyticsResponse.avgCompletionRate
                      ? getAnalyticsResponse.avgCompletionRate
                      : 0}
                    %
                  </H1>
                </Card>
              </Col>
            </Row>

            <div className="bg-white shadow-sm rounded-xl border border-gray-200 p-6 pt-3 w-full mt-4">
              <Row className="">
                <Col sm="12">
                  <div className="d-flex flex-row align-items-center justify-content-between mb-3">
                    <H2 className={'text-md font-semibold text-gray-900 mb-0'}>
                      Your Audience
                    </H2>
                    <div className="d-flex flex-row align-items-center gap-2">
                      <Listbox
                        value={selected}
                        onChange={(newValue) => {
                          setSelected(newValue);
                          if (getUserDetailsResponse?.defaultWorkspace?.id) {
                            const { startDate, endDate } = getDateRange(
                              newValue.name
                            );
                            dispatch(
                              FetchGetGraphData(
                                getUserDetailsResponse.defaultWorkspace.id,
                                startDate,
                                endDate,
                                session.access_token
                              )
                            );
                          }
                        }}
                      >
                        <div className="relative mt-2 w-[200px]">
                          <ListboxButton className="relative w-full cursor-default rounded-md bg-white py-1.5 pl-3 pr-10 text-left text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-600 sm:text-sm sm:leading-6">
                            <span className="block truncate">
                              {selected.name}
                            </span>
                            <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                              <ChevronUpDownIcon
                                aria-hidden="true"
                                className="h-5 w-5 text-gray-400"
                              />
                            </span>
                          </ListboxButton>

                          <ListboxOptions
                            transition
                            className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none data-[closed]:data-[leave]:opacity-0 data-[leave]:transition data-[leave]:duration-100 data-[leave]:ease-in sm:text-sm"
                          >
                            {people.map((person) => (
                              <ListboxOption
                                key={person.id}
                                value={person}
                                className="group relative cursor-default select-none py-2 pl-3 pr-9 text-gray-900 data-[focus]:bg-indigo-600 data-[focus]:text-white"
                              >
                                <span className="block truncate font-normal group-data-[selected]:font-semibold">
                                  {person.name}
                                </span>

                                <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-indigo-600 group-data-[focus]:text-white [.group:not([data-selected])_&]:hidden">
                                  <CheckIcon
                                    aria-hidden="true"
                                    className="h-5 w-5"
                                  />
                                </span>
                              </ListboxOption>
                            ))}
                          </ListboxOptions>
                        </div>
                      </Listbox>
                    </div>
                  </div>
                  {getGraphDataLoading ? (
                    <P>Loading chart...</P>
                  ) : getGraphDataResponse &&
                    getGraphDataResponse.length > 0 ? (
                    <Component data={getGraphDataResponse} />
                  ) : (
                    <Card>
                      <div className="text-center w-full py-4">
                        <P className="text-gray-500 text-lg">
                          No data found for the graph.
                        </P>
                      </div>
                    </Card>
                  )}
                </Col>
              </Row>
            </div>

            <div className="bg-white shadow-sm rounded-xl border border-gray-200 p-6 pt-4 w-full mt-4">
              <div className="d-flex flex-row align-items-center justify-content-between mb-3">
                <H2 className={'text-md font-semibold text-gray-900 mb-0'}>
                  Views
                </H2>
              </div>
              <Row className="mt-3 mb-3">
                <Table>
                  <thead>
                    <tr>
                      <th>SL No</th>
                      <th>Demo</th>
                      <th>Viewers</th>
                      <th>Engagement</th>
                      <th>Completion</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getAnalyticsTableDataLoading ? (
                      <tr>
                        <td colSpan={6} className="text-center">
                          Loading...
                        </td>
                      </tr>
                    ) : getAnalyticsTableDataResponse?.data &&
                      getAnalyticsTableDataResponse.data.length > 0 ? (
                      getAnalyticsTableDataResponse.data.map(
                        (item: any, index: number) => (
                          <tr key={item.id}>
                            <td>
                              {((currentPage - 1) * pageSize + index + 1)
                                .toString()
                                .padStart(2, '0')}
                            </td>
                            <td className="text-[12px] font-semibold !text-gray-900 mb-0 truncate">
                              <a href={`/demo/${item.id}`}>{item.title}</a>
                            </td>
                            <td>{item.view_count || 0}</td>
                            <td>{Math.floor(item.avg_progress)}%</td>
                            <td>
                              {(
                                (item.completed_views / item.total_views) *
                                  100 || 0
                              ).toFixed(1)}
                              %
                            </td>
                          </tr>
                        )
                      )
                    ) : (
                      <tr>
                        <td colSpan={6} className="text-center">
                          No data found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </Table>
                {!getAnalyticsTableDataLoading &&
                  getAnalyticsTableDataResponse?.data?.length > 0 &&
                  renderPagination()}
              </Row>
            </div>
          </Card>
        </WrapperContainer>
      </ViewContainer>
    </div>
  );
}

export default Analytics;
