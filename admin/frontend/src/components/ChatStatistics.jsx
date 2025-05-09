import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Card, 
  CardContent, 
  Typography, 
  Grid, 
  CircularProgress,
  Paper,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Divider
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import GroupIcon from '@mui/icons-material/Group';
import MessageIcon from '@mui/icons-material/Message';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { dashboardService } from '../services/apiService';

const StatCard = ({ title, value, icon, color }) => (
  <Card sx={{ height: '100%', bgcolor: color, color: 'white' }}>
    <CardContent>
      <Grid container spacing={2} alignItems="center">
        <Grid item xs={8}>
          <Typography variant="h6" component="div">
            {title}
          </Typography>
          <Typography variant="h3" component="div" fontWeight="bold">
            {value}
          </Typography>
        </Grid>
        <Grid item xs={4} sx={{ textAlign: 'right' }}>
          {icon}
        </Grid>
      </Grid>
    </CardContent>
  </Card>
);

const ChatStatistics = () => {
  const [statistics, setStatistics] = useState({
    totalUsers: 0,
    totalGroups: 0,
    totalMessages: 0,
    activeUsers: 0,
    topGroups: [],
    topUsers: [],
    loading: true,
    error: null
  });

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        const response = await dashboardService.getStatistics();
        
        if (response.success) {
          setStatistics({
            ...response,
            loading: false
          });
        } else {
          throw new Error('Failed to fetch statistics');
        }
      } catch (error) {
        console.error('Error fetching statistics:', error);
        
        // Fallback to dummy data if API fails (for demo purposes)
        setStatistics({
          totalUsers: 124,
          totalGroups: 38,
          totalMessages: 1546,
          activeUsers: 56,
          topGroups: [
            { groupName: 'Marketing Team', messageCount: 432 },
            { groupName: 'Development Team', messageCount: 365 },
            { groupName: 'Design Team', messageCount: 254 },
            { groupName: 'Project Managers', messageCount: 187 },
            { groupName: 'Executive Team', messageCount: 126 }
          ],
          topUsers: [
            { userName: 'John Doe', messageCount: 532, image: 'default.png' },
            { userName: 'Jane Smith', messageCount: 421, image: 'default.png' },
            { userName: 'Robert Johnson', messageCount: 356, image: 'default.png' },
            { userName: 'Emily Davis', messageCount: 298, image: 'default.png' },
            { userName: 'Michael Wilson', messageCount: 245, image: 'default.png' }
          ],
          loading: false,
          error: 'Using demo data: ' + error.message
        });
      }
    };

    fetchStatistics();
  }, []);

  if (statistics.loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Chat Application Statistics
      </Typography>
      
      {statistics.error && (
        <Typography color="warning.main" sx={{ mb: 2 }}>
          Note: {statistics.error}
        </Typography>
      )}
      
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard 
            title="Total Users" 
            value={statistics.totalUsers} 
            icon={<PersonIcon sx={{ fontSize: 40 }} />} 
            color="#3f51b5"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard 
            title="Total Groups" 
            value={statistics.totalGroups} 
            icon={<GroupIcon sx={{ fontSize: 40 }} />} 
            color="#f44336"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard 
            title="Total Messages" 
            value={statistics.totalMessages} 
            icon={<MessageIcon sx={{ fontSize: 40 }} />} 
            color="#4caf50"
          />
        </Grid>
        {/* <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Active Users" 
            value={statistics.activeUsers} 
            icon={<TrendingUpIcon sx={{ fontSize: 40 }} />} 
            color="#ff9800"
          />
        </Grid> */}
      </Grid>


    </Box>
  );
};

export default ChatStatistics;