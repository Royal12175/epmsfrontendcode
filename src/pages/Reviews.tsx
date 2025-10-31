import { useEffect, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Container,
  Grid,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
  Rating,
  Divider,
} from '@mui/material'
import axios from '../lib/axios'
import { useAppSelector } from '../hooks'

interface Employee { id: number; firstName: string; lastName: string }
interface Review { id: number; rating: number; comments?: string; employee: Employee; createdAt: string }

export default function Reviews() {
  const role = useAppSelector((s) => s.auth.user?.role)
  const [employees, setEmployees] = useState<Employee[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [employeeId, setEmployeeId] = useState<number | ''>('')
  const [rating, setRating] = useState<number | ''>('')
  const [comments, setComments] = useState('')
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    try {
      const [emps, revs] = await Promise.all([
        axios.get('/employees', { params: { page: 1, pageSize: 100 } }),
        axios.get('/reviews', { params: { page: 1, pageSize: 20 } }),
      ])
      setEmployees(emps.data.items)
      setReviews(revs.data.items)
    } catch (e: any) {
      setError(e.response?.data?.message || 'Failed to load')
    }
  }

  useEffect(() => {
    load()
  }, [])

  const submit = async () => {
    try {
      await axios.post('/reviews', { employeeId, rating, comments })
      setEmployeeId('')
      setRating('')
      setComments('')
      load()
    } catch (e: any) {
      setError(e.response?.data?.message || 'Failed to create review')
    }
  }

  return (
    <Container maxWidth="md" sx={{ mt: 6, mb: 6 }}>
      <Typography variant="h4" fontWeight={600} gutterBottom>
        Employee Reviews
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Share your feedback and view performance insights across your team.
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {/* Review Form */}
      {role !== 'Employee' && (
        <Paper
          elevation={3}
          sx={{
            p: 3,
            mb: 4,
            borderRadius: 3,
            background: '#fafafa',
          }}
        >
          <Typography variant="h6" gutterBottom>
            Submit a New Review
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              select
              label="Employee"
              fullWidth
              value={employeeId}
              onChange={(e) => setEmployeeId(parseInt(e.target.value, 10))}
            >
              {employees.map((e) => (
                <MenuItem key={e.id} value={e.id}>
                  {e.firstName} {e.lastName}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="Rating"
              fullWidth
              value={rating}
              onChange={(e) => setRating(parseInt(e.target.value, 10))}
            >
              {[1, 2, 3, 4, 5].map((r) => (
                <MenuItem key={r} value={r}>
                  {r}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Comments"
              fullWidth
              value={comments}
              onChange={(e) => setComments(e.target.value)}
            />

            <Button
              variant="contained"
              color="primary"
              onClick={submit}
              sx={{ minWidth: 120 }}
            >
              Submit
            </Button>
          </Stack>
        </Paper>
      )}

      {/* Reviews List */}
      <Grid container spacing={2}>
        {reviews.map((r) => (
          <Grid item xs={12} key={r.id}>
            <Paper
              elevation={2}
              sx={{
                p: 3,
                borderRadius: 2,
                transition: '0.3s',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  boxShadow: 4,
                },
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="h6">
                  {r.employee.firstName} {r.employee.lastName}
                </Typography>
                <Rating name="read-only" value={r.rating} readOnly />
              </Stack>

              {r.comments && (
                <Typography variant="body1" color="text.primary" sx={{ mt: 1 }}>
                  “{r.comments}”
                </Typography>
              )}

              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                {new Date(r.createdAt).toLocaleString()}
              </Typography>
            </Paper>
          </Grid>
        ))}

        {reviews.length === 0 && (
          <Box textAlign="center" py={5} color="text.secondary">
            <Typography>No reviews available yet.</Typography>
          </Box>
        )}
      </Grid>
    </Container>
  )
}
