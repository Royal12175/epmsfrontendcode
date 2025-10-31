import { Alert, Box, Container, Grid, Paper, Typography, useTheme, Divider } from '@mui/material'
import { useEffect, useState } from 'react'
import axios from '../lib/axios'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'

export default function Dashboard() {
  const theme = useTheme()
  const [data, setData] = useState<{ department: string; averageRating: number; count: number }[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    axios
      .get('/reports/department-averages')
      .then((res) => setData(res.data))
      .catch((e) => {
        const msg =
          e?.response?.status === 403
            ? 'You do not have access to analytics (Manager/Admin only).'
            : 'Failed to load analytics.'
        setError(msg)
      })
  }, [])

  return (
    <Container maxWidth="lg" sx={{ mt: 6, mb: 4 }}>
      <Paper
        elevation={3}
        sx={{
          p: 3,
          borderRadius: 3,
          backgroundColor: theme.palette.background.paper,
        }}
      >
        <Box sx={{ mb: 2 }}>
          <Typography variant="h5" sx={{ fontWeight: 600, color: theme.palette.text.primary }}>
            📊 Department Performance Overview
          </Typography>
          <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
            View the average ratings by department to understand overall performance.
          </Typography>
        </Box>

        <Divider sx={{ mb: 2 }} />

        {error && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {!error && (
          <Box sx={{ height: 400 }}>
            {data.length === 0 ? (
              <Typography
                variant="body1"
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  height: '100%',
                  color: theme.palette.text.secondary,
                }}
              >
                No data available.
              </Typography>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data}
                  margin={{ top: 20, right: 20, left: 10, bottom: 30 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                  <XAxis
                    dataKey="department"
                    tick={{ fill: theme.palette.text.secondary }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis tick={{ fill: theme.palette.text.secondary }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme.palette.background.paper,
                      border: `1px solid ${theme.palette.divider}`,
                    }}
                  />
                  <Legend />
                  <Bar
                    dataKey="averageRating"
                    fill={theme.palette.primary.main}
                    radius={[6, 6, 0, 0]}
                    barSize={50}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Box>
        )}
      </Paper>
    </Container>
  )
}
