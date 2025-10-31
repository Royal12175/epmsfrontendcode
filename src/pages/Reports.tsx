import { useEffect, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Container,
  Divider,
  Grid,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
  useTheme,
} from '@mui/material'
import axios from '../lib/axios'

interface AvgRow {
  department: string
  averageRating: number
  count: number
}

export default function Reports() {
  const theme = useTheme()
  const [averages, setAverages] = useState<AvgRow[]>([])
  const [error, setError] = useState<string | null>(null)
  const [department, setDepartment] = useState<string>('')
  const [from, setFrom] = useState<string>('')
  const [to, setTo] = useState<string>('')
  const [minRating, setMinRating] = useState<string>('')

  // Load initial data
  useEffect(() => {
    axios
      .get('/reports/department-averages')
      .then((res) => setAverages(res.data))
      .catch((e) => {
        const msg =
          e?.response?.status === 403
            ? 'You do not have access to reports (Manager/Admin only).'
            : 'Failed to load reports.'
        setError(msg)
      })
  }, [])

  const buildQuery = () => {
    const params: any = {}
    if (department) params.department = department
    if (from) params.from = from
    if (to) params.to = to
    if (minRating) params.minRating = minRating
    return params
  }

  const download = async (format: 'pdf' | 'xlsx') => {
    try {
      const res = await axios.get('/reports/export', {
        params: { format, ...buildQuery() },
        responseType: 'blob',
      })
      const blob = new Blob([res.data], {
        type:
          format === 'pdf'
            ? 'application/pdf'
            : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = format === 'pdf' ? 'department_report.pdf' : 'department_report.xlsx'
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Download failed')
    }
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 6, mb: 6 }}>
      <Typography variant="h4" fontWeight={600} gutterBottom>
        Department Reports
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Generate insights and download reports for performance analysis.
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {/* Filters Section */}
      <Paper
        elevation={3}
        sx={{
          p: 3,
          mb: 4,
          borderRadius: 3,
          backgroundColor: theme.palette.mode === 'light' ? '#fafafa' : '#1e1e1e',
        }}
      >
        <Typography variant="h6" gutterBottom>
          Filter Reports
        </Typography>
        <Divider sx={{ mb: 2 }} />

        <Grid container spacing={2}>
          <Grid item xs={12} md={3}>
            <TextField
              label="Department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              label="From"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              label="To"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={to}
              onChange={(e) => setTo(e.target.value)}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              label="Min Rating"
              select
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
              fullWidth
            >
              <MenuItem value="">Any</MenuItem>
              {[1, 2, 3, 4, 5].map((r) => (
                <MenuItem key={r} value={r.toString()}>
                  {r}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              justifyContent="flex-start"
              sx={{ mt: 1 }}
            >
              <Button
                variant="contained"
                color="primary"
                onClick={() => download('pdf')}
              >
                Download PDF
              </Button>
              <Button
                variant="outlined"
                color="primary"
                onClick={() => download('xlsx')}
              >
                Download Excel
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {/* Data Section */}
      <Paper
        elevation={2}
        sx={{
          p: 3,
          borderRadius: 3,
          backgroundColor: theme.palette.background.paper,
        }}
      >
        <Typography variant="h6" gutterBottom>
          Department Averages
        </Typography>
        <Divider sx={{ mb: 2 }} />

        {averages.length === 0 ? (
          <Box textAlign="center" py={4}>
            <Typography color="text.secondary">No data available</Typography>
          </Box>
        ) : (
          <Grid container spacing={2}>
            {averages.map((a) => (
              <Grid item xs={12} md={6} lg={4} key={a.department}>
                <Paper
                  elevation={1}
                  sx={{
                    p: 2.5,
                    borderRadius: 2,
                    transition: 'all 0.3s',
                    '&:hover': {
                      transform: 'translateY(-3px)',
                      boxShadow: 4,
                    },
                  }}
                >
                  <Typography
                    variant="subtitle1"
                    fontWeight={600}
                    color="primary"
                  >
                    {a.department}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {a.count} review{a.count !== 1 && 's'}
                  </Typography>

                  <Box sx={{ mt: 1.5 }}>
                    <Typography variant="h6" color="text.primary">
                      ⭐ {a.averageRating.toFixed(2)} / 5
                    </Typography>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        )}
      </Paper>
    </Container>
  )
}
