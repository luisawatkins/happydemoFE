import {
  Card,
  Col,
  H1,
  H2,
  H6,
  Image,
  Row,
  useToast,
  ViewContainer,
  WrapperContainer,
} from '@hd/ui-components';
import styles from './demo-analytics.module.scss';
import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useAuth } from '../../auth-scree/auth-provider/AuthProvider';
import { useParams } from 'react-router-dom';
import { FetchGetDemoAnalytics } from '../../../store/account/actions';

export interface DemoAnalyticsProps { }

export function DemoAnalytics(props: DemoAnalyticsProps) {
  const { id } = useParams<{ id: string }>();
  const { session } = useAuth();
  const dispatch = useAppDispatch();
  const { toast } = useToast();

  const demoAnalyticsData = useAppSelector(
    (state) => state.accountReducer.getDemoAnalyticsResponse
  );
  const loading = useAppSelector(
    (state) => state.accountReducer.getDemoAnalyticsLoading
  );
  const demoAnalyticsError = useAppSelector(
    (state) => state.accountReducer.getDemoAnalyticsError
  );

  const [analytics, setAnalytics] = useState({
    id: '',
    title: '',
    view_count: 0,
    total_views: 0,
    completed_views: 0,
    avg_progress: 0
  });

  useEffect(() => {
    if (id && session?.access_token) {
      dispatch(FetchGetDemoAnalytics(id, session.access_token));
    }
  }, [id, session?.access_token, dispatch]);

  useEffect(() => {
    if (demoAnalyticsData?.data?.data) {
      setAnalytics({
        ...demoAnalyticsData.data.data,
        total_views: Number(demoAnalyticsData.data.data.total_views) || 0,
        completed_views: Number(demoAnalyticsData.data.data.completed_views) || 0
      });
    }
  }, [demoAnalyticsData]);

  useEffect(() => {
    if (demoAnalyticsError) {
      toast({
        variant: 'destructive',
        title: String(demoAnalyticsError),
        description: 'Failed to fetch demo analytics',
        duration: 2000
      });
    }
  }, [demoAnalyticsError, toast]);

  const completionRate = analytics.total_views > 0
    ? ((analytics.completed_views / analytics.total_views) * 100).toFixed(1)
    : '0';

  return (
    <div className={styles['container']}>
      <style>{`
        .main_body {
          background: #f9f9f9 !important;
        }
        .nav {
          background: #f9f9f9 !important;
          border-bottom: transparent !important
        }
        .wrapper-container {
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
          {/* <div className="row">
            <div id="choose-plan" className="subdiv mt-2 mb-4 col-sm-12">
              <H2 className="text-xl font-semibold">Demo Analytics</H2>
              <P className="text-[#676767] text-xs font-normal mb-2">
                Performance metrics for your demo: {analytics.title}
              </P>
            </div>
          </div> */}

          <Card className='!bg-transparent'>
            <Row className="mb-3">
              <div className="d-flex flex-row align-items-center justify-content-between">
                <H2 className={'text-md font-semibold text-gray-900 mb-0'}>Stats</H2>
              </div>
            </Row>

            <Row>
              <Col sm="4">
                <Card className='shadow-sm rounded-xl'>
                  <div className="flexDiv font-semibold">
                    <H6>Total Views</H6>
                    <Image src="../assets/icons/eye.svg" />
                  </div>

                  <H1>{analytics.total_views}</H1>

                </Card>
              </Col>

              <Col sm="4">
                <Card className='shadow-sm rounded-xl'>
                  <div className="flexDiv font-semibold">
                    <H6>Engagement</H6>
                    <Image src="../assets/icons/people.svg" />
                  </div>
                  <H1>{analytics.avg_progress.toFixed(1)}%</H1>
                </Card>
              </Col>

              <Col sm="4">
                <Card className='shadow-sm rounded-xl'>
                  <div className="flexDiv font-semibold">
                    <H6>Completion Rate</H6>
                    <Image src="../assets/icons/diagram.svg" />
                  </div>
                  <H1>{completionRate}%</H1>
                </Card>
              </Col>
            </Row>

            <div className='bg-white shadow-sm rounded-xl border border-gray-200 p-6 pt-4 w-full mt-4'>
              <div className="d-flex flex-row align-items-center justify-content-between mb-3">
                <H2 className={'text-md font-semibold text-gray-900 mb-0'}>Performance Summary</H2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <H6 className="text-sm font-medium text-gray-500">Unique Viewers</H6>
                  <H2 className="text-2xl font-semibold">{analytics.view_count}</H2>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <H6 className="text-sm font-medium text-gray-500">Completed Views</H6>
                  <H2 className="text-2xl font-semibold">{analytics.completed_views}</H2>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <H6 className="text-sm font-medium text-gray-500">Average Progress</H6>
                  <H2 className="text-2xl font-semibold">{analytics.avg_progress.toFixed(1)}%</H2>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <H6 className="text-sm font-medium text-gray-500">Completion Rate</H6>
                  <H2 className="text-2xl font-semibold">{completionRate}%</H2>
                </div>
              </div>
            </div>
          </Card>
        </WrapperContainer>
      </ViewContainer>
    </div>
  );
}

export default DemoAnalytics;