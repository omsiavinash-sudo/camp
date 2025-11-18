import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
    Box,
    Container,
    Card,
    CardContent,
    Typography,
    Button,
    Grid,
    Checkbox,
    FormControlLabel,
    FormControl,
    FormLabel,
    RadioGroup,
    Radio,
    TextField,
    Alert,
    CircularProgress,
    Chip,
    Paper,
    Divider,
    Fade,
    Grow,
    alpha,
    Dialog,
    DialogTitle,
    DialogContent,
    IconButton
} from '@mui/material';
import {
    MedicalServices as MedicalServicesIcon,
    Visibility as VisibilityIcon,
    Science as ScienceIcon,
    LocalHospital as LocalHospitalIcon,
    History as HistoryIcon,
    Download as DownloadIcon,
    Refresh as RefreshIcon,
    ArrowBack as ArrowBackIcon,
    Save as SaveIcon,
    Close as CloseIcon
} from '@mui/icons-material';
import axios from '../utils/axios';
import jsPDF from 'jspdf';

export default function DoctorExamFixed() {
    const { id: registrationId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const prevExamsRef = useRef(null);

    const [previousExams, setPreviousExams] = useState([]);
    const [showPrevious, setShowPrevious] = useState(false);
    const [openDialog, setOpenDialog] = useState(false);
    const [loadingPrev, setLoadingPrev] = useState(false);
    const [selectedExam, setSelectedExam] = useState(null);
    const [openDetailDialog, setOpenDetailDialog] = useState(false);
    const [registrationDetails, setRegistrationDetails] = useState(null);
    const [visual, setVisual] = useState([]);
    const [via, setVia] = useState('Negative');
    const [extendsEndo, setExtendsEndo] = useState('No');
    const [quadrantCount, setQuadrantCount] = useState('TwoOrLess');
    const [quadrantSelected, setQuadrantSelected] = useState([]);
    const [biopsyTaken, setBiopsyTaken] = useState(false);
    const [biopsySiteNotes, setBiopsySiteNotes] = useState('');
    const [actions, setActions] = useState([]);
    const [otherActionText, setOtherActionText] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (registrationId) {
            fetchRegistrationDetails();
            if (location?.state?.showPrevious) {
                fetchPreviousExams();
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [registrationId]);

    const fetchRegistrationDetails = async () => {
        try {
            const res = await axios.get(`/registrations/${registrationId}`);
            setRegistrationDetails(res.data);
        } catch (err) {
            console.error('Error fetching registration details:', err);
        }
    };

    const fetchPreviousExams = async () => {
        setLoadingPrev(true);
        try {
            const res = await axios.get(`/doctor-exams/registration/${registrationId}`);
            setPreviousExams(res.data);
            setShowPrevious(true);
            setOpenDialog(true);
        } catch (err) {
            console.error('Error fetching previous exams:', err);
        } finally {
            setLoadingPrev(false);
        }
    };

    const generatePdf = () => {
        if (!previousExams || previousExams.length === 0) {
            throw new Error('No examinations to export');
        }

        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const margin = 25.4;
        const marginLeft = margin;
        const marginRight = margin;
        const marginTop = margin;
        const marginBottom = margin;
        const contentWidth = pageWidth - marginLeft - marginRight;
        let y = marginTop;
        const lineHeight = 7;
        let pageNumber = 1;

        const addPageNumber = () => {
            pdf.setFontSize(9);
            pdf.setTextColor(128);
            pdf.text(`Page ${pageNumber}`, pageWidth - marginRight, pageHeight - (marginBottom / 2), { align: 'right' });
        };

        const addPageHeader = () => {
            y = marginTop;

            pdf.setFontSize(20);
            pdf.setFont(undefined, 'bold');
            pdf.setTextColor(0);
            pdf.text('Medical Examination Report', pageWidth/2, y, { align: 'center' });
            y += lineHeight * 2;

            pdf.setDrawColor(0);
            pdf.setLineWidth(0.1);
            const boxStartY = y;
            const boxHeight = lineHeight * 6;

            pdf.rect(marginLeft, boxStartY, contentWidth, boxHeight);

            pdf.setFontSize(11);
            pdf.text('Patient Details:', marginLeft + 5, boxStartY + lineHeight);

            pdf.setFontSize(10);
            pdf.setFont(undefined, 'normal');

            const col1 = marginLeft + 10;
            const col2 = marginLeft + (contentWidth / 2);
            y = boxStartY + lineHeight * 2.5;

            const addField = (x, label, value) => {
                pdf.text(`${label}: ${value || 'N/A'}`, x, y);
            };

            addField(col1, 'Name', registrationDetails?.name);
            addField(col2, 'Camp', registrationDetails?.camp_name);
            y += lineHeight;

            addField(col1, 'Age', registrationDetails?.age);
            addField(col2, 'Gender', registrationDetails?.gender);
            y += lineHeight;

            addField(col1, 'Mobile', registrationDetails?.mobile);
            addField(col2, 'OPD', registrationDetails?.uid || registrationId);

            y = boxStartY + boxHeight + lineHeight;
            return y;
        };

        // Add header to first page
        y = addPageHeader();
        addPageNumber();

        // Add exams
        previousExams.forEach((exam, idx) => {
            if (y > pageHeight - marginBottom - lineHeight * 10) {
                pdf.addPage();
                pageNumber++;
                y = addPageHeader();
                addPageNumber();
            }

            pdf.setFillColor(245, 245, 245);
            pdf.rect(marginLeft, y - lineHeight/2, contentWidth, lineHeight * 2, 'F');
            
            pdf.setFont(undefined, 'bold');
            pdf.text(`Examination ${idx + 1}`, marginLeft + 5, y);
            const examDate = exam.created_at ? new Date(exam.created_at).toLocaleString() : '-';
            pdf.text(examDate, marginLeft + contentWidth - 5, y, { align: 'right' });
            y += lineHeight * 2;

            pdf.setFont(undefined, 'normal');
            
            // VIA Result with color coding
            const viaText = `VIA Result: ${exam.via_result || 'N/A'}`;
            if (exam.via_result === 'Positive') {
                pdf.setTextColor(255, 0, 0);
            } else if (exam.via_result === 'Negative') {
                pdf.setTextColor(0, 128, 0);
            }
            pdf.text(viaText, marginLeft + 5, y);
            pdf.setTextColor(0);
            y += lineHeight;

            // Visual Findings
            const visualFindings = Array.isArray(exam.visual_findings) 
                ? exam.visual_findings.join(', ') 
                : exam.visual_findings || 'N/A';
            pdf.text(`Visual Findings: ${visualFindings}`, marginLeft + 5, y);
            y += lineHeight * 2;

            // Additional details for VIA positive cases
            if (exam.via_result === 'Positive') {
                pdf.setFillColor(248, 248, 248);
                pdf.rect(marginLeft, y, contentWidth, lineHeight * 8, 'F');
                
                pdf.setFont(undefined, 'bold');
                pdf.text('Findings after application of 5% acetic (V.I.A):', marginLeft + 5, y);
                y += lineHeight * 1.5;

                pdf.text('Does the acetowhite lesion extend into the endocervical canal?', marginLeft + 10, y);
                y += lineHeight;
                pdf.setFont(undefined, 'normal');
                pdf.text(`Answer: ${exam.via_extends_endocervical || 'No'}`, marginLeft + 15, y);
                y += lineHeight * 1.5;

                pdf.setFont(undefined, 'bold');
                pdf.text('How many quadrants are involved?', marginLeft + 10, y);
                y += lineHeight;
                pdf.setFont(undefined, 'normal');
                const quadrantCountText = exam.via_quadrant_count === 'TwoOrLess' ? 'Two or Less' 
                    : exam.via_quadrant_count === 'Three' ? 'Three'
                    : exam.via_quadrant_count === 'Four' ? 'Four' : '-';
                pdf.text(`Answer: ${quadrantCountText}`, marginLeft + 15, y);
                y += lineHeight * 1.5;

                if (exam.via_quadrants && exam.via_quadrants.length > 0) {
                    pdf.setFont(undefined, 'bold');
                    pdf.text('Which quadrants are involved?', marginLeft + 10, y);
                    y += lineHeight;
                    pdf.setFont(undefined, 'normal');

                    const quadrantsList = Array.isArray(exam.via_quadrants) 
                        ? exam.via_quadrants 
                        : [exam.via_quadrants];
                    const allQuadrants = ['IA', 'IB', 'IIA', 'IIB', 'IIIA', 'IIIB', 'IVA', 'IVB'];
                    
                    allQuadrants.forEach((q, i) => {
                        const isChecked = quadrantsList.includes(q);
                        pdf.text(`[${isChecked ? 'x' : ' '}] ${q}`, 
                            marginLeft + 15 + (i % 4) * 30, 
                            y + Math.floor(i / 4) * lineHeight
                        );
                    });
                    y += lineHeight * 3;
                }
            }

            // Biopsy information
            if (exam.biopsy_taken) {
                pdf.setFont(undefined, 'bold');
                pdf.text('Biopsy:', marginLeft + 5, y);
                pdf.setFont(undefined, 'normal');
                pdf.text('Yes', marginLeft + 10, y);
                y += lineHeight;
                
                if (exam.biopsy_site_notes) {
                    pdf.setFont(undefined, 'italic');
                    const biopsyLines = pdf.splitTextToSize(exam.biopsy_site_notes, contentWidth - 15);
                    biopsyLines.forEach(line => {
                        pdf.text(line, marginLeft + 10, y);
                        y += lineHeight;
                    });
                }
                y += lineHeight;
            }

            // Actions taken
            pdf.setFont(undefined, 'bold');
            pdf.text('Actions Taken:', marginLeft + 5, y);
            y += lineHeight;
            pdf.setFont(undefined, 'normal');
            if (exam.actions_taken && exam.actions_taken.length > 0) {
                const actionText = Array.isArray(exam.actions_taken) 
                    ? exam.actions_taken.join(', ') 
                    : exam.actions_taken;
                const actionLines = pdf.splitTextToSize(actionText, contentWidth - 15);
                actionLines.forEach(line => {
                    pdf.text(line, marginLeft + 10, y);
                    y += lineHeight;
                });
            } else {
                pdf.text('None', marginLeft + 10, y);
                y += lineHeight;
            }

            // Add separator
            y += lineHeight;
            pdf.setDrawColor(200);
            pdf.line(marginLeft, y, marginLeft + contentWidth, y);
            y += lineHeight * 1.5;
        });

        return pdf;
    };

    const handlePdfDownload = () => {
        try {
            const doc = generatePdf();
            doc.save(`registration_${registrationId}_examinations.pdf`);
        } catch (err) {
            console.error('Failed to generate PDF:', err);
            alert('Failed to generate PDF');
        }
    };

    const safeParseVisual = (raw) => {
        if (Array.isArray(raw)) return raw;
        if (typeof raw === 'string') {
            try {
                const parsed = JSON.parse(raw);
                return Array.isArray(parsed) ? parsed : [];
            } catch {
                return [];
            }
        }
        return [];
    };

    const safeParseActions = (raw) => {
        if (Array.isArray(raw)) return raw;
        if (typeof raw === 'string') {
            try {
                const parsed = JSON.parse(raw);
                return Array.isArray(parsed) ? parsed : [];
            } catch {
                return [];
            }
        }
        return [];
    };

    const toggleVisual = (id) => setVisual((s) => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
    
    const toggleQuadrant = (q) => {
        setQuadrantSelected((s) => {
            // If quadrant is already selected, remove it
            if (s.includes(q)) {
                return s.filter(x => x !== q);
            }
            
            // Determine max allowed quadrants based on quadrant count
            let maxQuadrants = 2;
            if (quadrantCount === 'Three') maxQuadrants = 3;
            else if (quadrantCount === 'Four') maxQuadrants = 4;
            
            // If already at max, don't add more
            if (s.length >= maxQuadrants) {
                return s;
            }
            
            // Add the new quadrant
            return [...s, q];
        });
    };
    
    const toggleAction = (id) => setActions((s) => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);

    const patientFullName = registrationDetails 
        ? [registrationDetails.first_name, registrationDetails.middle_name, registrationDetails.last_name]
            .filter(Boolean).join(' ')
        : 'Loading...';

    if (!registrationDetails) {
        return (
            <Box
                sx={{
                    minHeight: '100vh',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <CircularProgress size={60} sx={{ color: 'white' }} />
            </Box>
        );
    }

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        setError('');
        setSuccess('');
        setSubmitting(true);

        try {
            const payload = {
                registration_id: registrationId,
                visual_findings: JSON.stringify(visual),
                via_result: via,
                extends_endocervical: extendsEndo === 'Yes',
                quadrant_count: quadrantCount,
                quadrants_involved: JSON.stringify(quadrantSelected),
                biopsy_taken: biopsyTaken,
                biopsy_site_notes: biopsySiteNotes || null,
                actions_taken: JSON.stringify(actions),
                actions_other_text: otherActionText || null
            };

            await axios.post('/doctor-exams', payload);
            setSuccess('Examination saved successfully!');
            
            setTimeout(() => {
                navigate(-1);
            }, 1500);
        } catch (err) {
            console.error('Error saving examination:', err);
            setError(err.response?.data?.error || 'Failed to save examination');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                pb: 8,
            }}
        >
            {/* Header */}
            <Container maxWidth="xl" sx={{ py: { xs: 3, md: 5 } }}>
                <Fade in timeout={400}>
                    <Card
                        elevation={0}
                        sx={{
                            borderRadius: 4,
                            background: 'rgba(255, 255, 255, 0.98)',
                            backdropFilter: 'blur(20px)',
                            boxShadow: `0 8px 32px ${alpha('#000', 0.15)}`,
                            overflow: 'hidden',
                            mb: { xs: 3, md: 4 },
                        }}
                    >
                        <Box
                            sx={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                p: { xs: 3, md: 5 },
                            }}
                        >
                            <Button
                                variant="text"
                                startIcon={<ArrowBackIcon />}
                                onClick={() => navigate(-1)}
                                sx={{
                                    color: 'white',
                                    mb: 2,
                                    fontWeight: 600,
                                    '&:hover': {
                                        background: 'rgba(255, 255, 255, 0.1)',
                                    }
                                }}
                            >
                                Back
                            </Button>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 3, flexWrap: 'wrap' }}>
                                <Box
                                    sx={{
                                        display: 'inline-flex',
                                        p: 2,
                                        borderRadius: 3,
                                        background: 'rgba(255, 255, 255, 0.25)',
                                        backdropFilter: 'blur(10px)',
                                    }}
                                >
                                    <MedicalServicesIcon sx={{ fontSize: 40, color: 'white' }} />
                                </Box>
                                <Box sx={{ flexGrow: 1 }}>
                                    <Typography
                                        variant="h3"
                                        sx={{
                                            fontWeight: 800,
                                            color: 'white',
                                            mb: 1,
                                            fontSize: { xs: '2rem', md: '2.5rem' },
                                        }}
                                    >
                                        Doctor Examination
                                    </Typography>
                                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                                        <Chip
                                            label={patientFullName}
                                            sx={{
                                                bgcolor: alpha('#667eea', 0.1),
                                                backdropFilter: 'blur(10px)',
                                                color: 'white',
                                                fontWeight: 600,
                                                fontSize: '1rem',
                                                px: 1,
                                                border: '1px solid rgba(255, 255, 255, 0.3)',
                                            }}
                                        />
                                        {registrationDetails.opd_number && (
                                            <Chip
                                                label={`OPD: ${registrationDetails.opd_number}`}
                                                sx={{
                                                    bgcolor: alpha('#764ba2', 0.1),
                                                    backdropFilter: 'blur(10px)',
                                                    color: 'white',
                                                    fontWeight: 600,
                                                    fontSize: '1rem',
                                                    px: 1,
                                                    border: '1px solid rgba(255, 255, 255, 0.3)',
                                                }}
                                            />
                                        )}
                                    </Box>
                                </Box>
                                <Button
                                    variant="contained"
                                    startIcon={loadingPrev ? <CircularProgress size={20} sx={{ color: 'white' }} /> : <HistoryIcon />}
                                    onClick={fetchPreviousExams}
                                    disabled={loadingPrev}
                                    sx={{
                                        bgcolor: 'rgba(255, 255, 255, 0.25)',
                                        backdropFilter: 'blur(10px)',
                                        color: 'white',
                                        fontWeight: 600,
                                        px: 3,
                                        py: 1.5,
                                        borderRadius: 2,
                                        border: '1px solid rgba(255, 255, 255, 0.3)',
                                        '&:hover': {
                                            bgcolor: 'rgba(255, 255, 255, 0.35)',
                                        },
                                    }}
                                >
                                    Previous Examinations
                                </Button>
                            </Box>

                            {success && (
                                <Alert severity="success" sx={{ borderRadius: 2, boxShadow: `0 4px 12px ${alpha('#000', 0.1)}` }}>
                                    {success}
                                </Alert>
                            )}
                            {error && (
                                <Alert severity="error" sx={{ borderRadius: 2, boxShadow: `0 4px 12px ${alpha('#000', 0.1)}` }}>
                                    {error}
                                </Alert>
                            )}
                        </Box>
                    </Card>
                </Fade>

                {/* Previous Examinations */}
                {showPrevious && (
                    <Grow in timeout={600}>
                        <Card
                            ref={prevExamsRef}
                            elevation={0}
                            sx={{
                                borderRadius: 4,
                                background: 'rgba(255, 255, 255, 0.98)',
                                backdropFilter: 'blur(20px)',
                                boxShadow: `0 8px 32px ${alpha('#000', 0.1)}`,
                                mb: { xs: 3, md: 4 },
                                overflow: 'hidden',
                            }}
                        >
                            <Box
                                sx={{
                                    background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                                    p: { xs: 2.5, md: 3 },
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    flexWrap: 'wrap',
                                    gap: 2,
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Box
                                        sx={{
                                            display: 'inline-flex',
                                            p: 1.5,
                                            borderRadius: 2,
                                            background: 'rgba(255, 255, 255, 0.25)',
                                        }}
                                    >
                                        <HistoryIcon sx={{ fontSize: 28, color: 'white' }} />
                                    </Box>
                                    <Box>
                                        <Typography variant="h6" sx={{ fontWeight: 700, color: 'white', lineHeight: 1.2 }}>
                                            Previous Examinations
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                                            {previousExams.length} examination(s) found
                                        </Typography>
                                    </Box>
                                </Box>
                                <Box sx={{ display: 'flex', gap: 2 }}>
                                    <Button
                                        variant="outlined"
                                        startIcon={<RefreshIcon />}
                                        onClick={fetchPreviousExams}
                                        disabled={loadingPrev}
                                        sx={{
                                            borderColor: 'rgba(255, 255, 255, 0.5)',
                                            color: 'white',
                                            fontWeight: 600,
                                            '&:hover': {
                                                borderColor: 'white',
                                                bgcolor: 'rgba(255, 255, 255, 0.1)',
                                            },
                                        }}
                                    >
                                        Refresh
                                    </Button>
                                    {previousExams.length > 0 && (
                                        <Button
                                            variant="contained"
                                            startIcon={<DownloadIcon />}
                                            onClick={handlePdfDownload}
                                            sx={{
                                                bgcolor: 'white',
                                                color: '#4facfe',
                                                fontWeight: 600,
                                                '&:hover': {
                                                    bgcolor: 'rgba(255, 255, 255, 0.9)',
                                                },
                                            }}
                                        >
                                            Download PDF
                                        </Button>
                                    )}
                                </Box>
                            </Box>
                            <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                                {previousExams.length === 0 ? (
                                    <Box sx={{ textAlign: 'center', py: 6 }}>
                                        <VisibilityIcon sx={{ fontSize: 64, color: alpha('#4facfe', 0.3), mb: 2 }} />
                                        <Typography variant="h6" color="text.secondary" gutterBottom>
                                            No previous examinations found
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            This is the first examination for this patient
                                        </Typography>
                                    </Box>
                                ) : (
                                    <Grid container spacing={3}>
                                        {previousExams.map((exam, idx) => (
                                            <Grid item xs={12} md={6} lg={4} key={exam.id || idx}>
                                                <Paper
                                                    elevation={0}
                                                    sx={{
                                                        p: 3,
                                                        borderRadius: 3,
                                                        border: '2px solid',
                                                        borderColor: alpha('#4facfe', 0.2),
                                                        transition: 'all 0.3s ease',
                                                        '&:hover': {
                                                            borderColor: '#4facfe',
                                                            transform: 'translateY(-4px)',
                                                            boxShadow: `0 8px 24px ${alpha('#4facfe', 0.2)}`,
                                                        }
                                                    }}
                                                >
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                                        <Chip
                                                            label={`#${idx + 1}`}
                                                            size="small"
                                                            sx={{
                                                                bgcolor: alpha('#4facfe', 0.1),
                                                                color: '#4facfe',
                                                                fontWeight: 700,
                                                            }}
                                                        />
                                                    </Box>
                                                    {exam.exam_date && (
                                                        <Box sx={{ mb: 2 }}>
                                                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                                                                Examination Date & Time
                                                            </Typography>
                                                            <Typography variant="body2" fontWeight={600} color="#4facfe">
                                                                {new Date(exam.exam_date).toLocaleDateString('en-IN', { 
                                                                    day: '2-digit', 
                                                                    month: 'short', 
                                                                    year: 'numeric' 
                                                                })}
                                                                {' at '}
                                                                {new Date(exam.exam_date).toLocaleTimeString('en-IN', { 
                                                                    hour: '2-digit', 
                                                                    minute: '2-digit',
                                                                    hour12: true 
                                                                })}
                                                            </Typography>
                                                        </Box>
                                                    )}
                                                    <Divider sx={{ my: 2 }} />
                                                    {exam.via_result && (
                                                        <Box
                                                            sx={{
                                                                p: 2,
                                                                borderRadius: 2,
                                                                bgcolor: exam.via_result === 'Positive'
                                                                    ? alpha('#f44336', 0.1)
                                                                    : exam.via_result === 'Negative'
                                                                    ? alpha('#4caf50', 0.1)
                                                                    : alpha('#ff9800', 0.1),
                                                                mb: 2,
                                                            }}
                                                        >
                                                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                                                                VIA Result
                                                            </Typography>
                                                            <Typography variant="body1" fontWeight={700}>
                                                                {exam.via_result}
                                                            </Typography>
                                                        </Box>
                                                    )}
                                                    {exam.visual_findings && (
                                                        <Box
                                                            sx={{
                                                                p: 2,
                                                                borderRadius: 2,
                                                                bgcolor: alpha('#667eea', 0.05),
                                                            }}
                                                        >
                                                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                                                                Visual Findings
                                                            </Typography>
                                                            <Typography variant="body2">
                                                                {safeParseVisual(exam.visual_findings).join(', ') || 'None'}
                                                            </Typography>
                                                        </Box>
                                                    )}
                                                    <Button
                                                        fullWidth
                                                        variant="contained"
                                                        sx={{
                                                            mt: 2,
                                                            bgcolor: '#4facfe',
                                                            color: 'white',
                                                            fontWeight: 600,
                                                            '&:hover': {
                                                                bgcolor: '#3d8fd1',
                                                            },
                                                        }}
                                                        onClick={() => {
                                                            setSelectedExam(exam);
                                                            setOpenDetailDialog(true);
                                                        }}
                                                    >
                                                        View Details
                                                    </Button>
                                                </Paper>
                                            </Grid>
                                        ))}
                                    </Grid>
                                )}
                            </CardContent>
                        </Card>
                    </Grow>
                )}

                {/* Previous Examinations Dialog
                <Dialog
                    open={openDialog}
                    onClose={() => setOpenDialog(false)}
                    maxWidth="lg"
                    fullWidth
                    PaperProps={{
                        sx: {
                            borderRadius: 4,
                            background: 'rgba(255, 255, 255, 0.98)',
                            backdropFilter: 'blur(20px)',
                        }
                    }}
                >
                    <DialogTitle
                        sx={{
                            background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                            p: { xs: 2.5, md: 3 },
                            color: 'white',
                        }}
                    >
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Box
                                    sx={{
                                        display: 'inline-flex',
                                        p: 1.5,
                                        borderRadius: 2,
                                        background: 'rgba(255, 255, 255, 0.25)',
                                    }}
                                >
                                    <HistoryIcon sx={{ fontSize: 28, color: 'white' }} />
                                </Box>
                                <Box>
                                    <Typography variant="h6" sx={{ fontWeight: 700, color: 'white', lineHeight: 1.2 }}>
                                        Previous Examinations
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                                        {previousExams.length} examination(s) found
                                    </Typography>
                                </Box>
                            </Box>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                                <IconButton
                                    onClick={fetchPreviousExams}
                                    disabled={loadingPrev}
                                    sx={{
                                        color: 'white',
                                        '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' }
                                    }}
                                >
                                    <RefreshIcon />
                                </IconButton>
                                {previousExams.length > 0 && (
                                    <IconButton
                                        onClick={handlePdfDownload}
                                        sx={{
                                            color: 'white',
                                            '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' }
                                        }}
                                    >
                                        <DownloadIcon />
                                    </IconButton>
                                )}
                                <IconButton
                                    onClick={() => setOpenDialog(false)}
                                    sx={{
                                        color: 'white',
                                        '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' }
                                    }}
                                >
                                    <CloseIcon />
                                </IconButton>
                            </Box>
                        </Box>
                    </DialogTitle>
                    <DialogContent sx={{ p: { xs: 3, md: 4 }, maxHeight: '70vh', overflowY: 'auto' }}>
                        {previousExams.length === 0 ? (
                            <Box sx={{ textAlign: 'center', py: 6 }}>
                                <VisibilityIcon sx={{ fontSize: 64, color: alpha('#4facfe', 0.3), mb: 2 }} />
                                <Typography variant="h6" color="text.secondary" gutterBottom>
                                    No previous examinations found
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    This is the first examination for this patient
                                </Typography>
                            </Box>
                        ) : (
                            <Grid container spacing={3}>
                                {previousExams.map((exam, idx) => (
                                    <Grid item xs={12} md={6} lg={4} key={exam.id || idx}>
                                        <Paper
                                            elevation={0}
                                            sx={{
                                                p: 3,
                                                borderRadius: 3,
                                                border: '2px solid',
                                                borderColor: alpha('#4facfe', 0.2),
                                                transition: 'all 0.3s ease',
                                                '&:hover': {
                                                    borderColor: '#4facfe',
                                                    transform: 'translateY(-4px)',
                                                    boxShadow: `0 8px 24px ${alpha('#4facfe', 0.2)}`,
                                                }
                                            }}
                                        >
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                                <Chip
                                                    label={`#${idx + 1}`}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: alpha('#4facfe', 0.1),
                                                        color: '#4facfe',
                                                        fontWeight: 700,
                                                    }}
                                                />
                                            </Box>
                                            {exam.exam_date && (
                                                <Box sx={{ mb: 2 }}>
                                                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                                                        Examination Date & Time
                                                    </Typography>
                                                    <Typography variant="body2" fontWeight={600} color="#4facfe">
                                                        {new Date(exam.exam_date).toLocaleDateString('en-IN', { 
                                                            day: '2-digit', 
                                                            month: 'short', 
                                                            year: 'numeric' 
                                                        })}
                                                        {' at '}
                                                        {new Date(exam.exam_date).toLocaleTimeString('en-IN', { 
                                                            hour: '2-digit', 
                                                            minute: '2-digit',
                                                            hour12: true 
                                                        })}
                                                    </Typography>
                                                </Box>
                                            )}
                                            <Divider sx={{ my: 2 }} />
                                            {exam.via_result && (
                                                <Box
                                                    sx={{
                                                        p: 2,
                                                        borderRadius: 2,
                                                        bgcolor: exam.via_result === 'Positive'
                                                            ? alpha('#f44336', 0.1)
                                                            : exam.via_result === 'Negative'
                                                            ? alpha('#4caf50', 0.1)
                                                            : alpha('#ff9800', 0.1),
                                                        mb: 2,
                                                    }}
                                                >
                                                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                                                        VIA Result
                                                    </Typography>
                                                    <Typography variant="body1" fontWeight={700}>
                                                        {exam.via_result}
                                                    </Typography>
                                                </Box>
                                            )}
                                            {exam.visual_findings && (
                                                <Box
                                                    sx={{
                                                        p: 2,
                                                        borderRadius: 2,
                                                        bgcolor: alpha('#667eea', 0.05),
                                                        mb: 2,
                                                    }}
                                                >
                                                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                                                        Visual Findings
                                                    </Typography>
                                                    <Typography variant="body2">
                                                        {safeParseVisual(exam.visual_findings).join(', ') || 'None'}
                                                    </Typography>
                                                </Box>
                                            )}
                                            <Button
                                                fullWidth
                                                variant="contained"
                                                onClick={() => {
                                                    setOpenDialog(false);
                                                    navigate(`/previous-exam/${exam.id}`);
                                                }}
                                                sx={{
                                                    mt: 1,
                                                    bgcolor: '#4facfe',
                                                    color: 'white',
                                                    fontWeight: 600,
                                                    '&:hover': {
                                                        bgcolor: '#3d8fd1',
                                                    },
                                                }}
                                            >
                                                View Full Details
                                            </Button>
                                        </Paper>
                                    </Grid>
                                ))}
                            </Grid>
                        )}
                    </DialogContent>
                </Dialog> */}

                {/* Examination Form */}
                <Grid container spacing={{ xs: 3, md: 4 }}>
                    {/* Visual Examination */}
                    <Grid item xs={12}>
                        <Grow in timeout={900}>
                            <Card
                                elevation={0}
                                sx={{
                                    borderRadius: 4,
                                    background: 'rgba(255, 255, 255, 0.98)',
                                    backdropFilter: 'blur(20px)',
                                    boxShadow: `0 8px 32px ${alpha('#000', 0.1)}`,
                                    overflow: 'hidden',
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        boxShadow: `0 12px 40px ${alpha('#667eea', 0.15)}`,
                                    }
                                }}
                            >
                                <Box
                                    sx={{
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        p: { xs: 1.5, md: 2 },
                                    }}
                                >
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                        <Box
                                            sx={{
                                                display: 'inline-flex',
                                                p: 1,
                                                borderRadius: 2,
                                                background: 'rgba(255, 255, 255, 0.25)',
                                            }}
                                        >
                                            <VisibilityIcon sx={{ fontSize: 24, color: 'white' }} />
                                        </Box>
                                        <Box>
                                            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'white', lineHeight: 1.2 }}>
                                                Visual Examination Findings
                                            </Typography>
                                            <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                                                Select all applicable findings
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Box>
                                <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
                                    <Grid container spacing={2}>
                                        {['Nabothian', 'Leukoplakia', 'Polyp', 'AnyGrowth'].map(finding => (
                                            <Grid item xs={6} sm={3} key={finding}>
                                                <Paper
                                                    elevation={0}
                                                    sx={{
                                                        p: 1,
                                                        borderRadius: 1.5,
                                                        border: '1px solid',
                                                        borderColor: visual.includes(finding) ? '#667eea' : alpha('#667eea', 0.2),
                                                        background: visual.includes(finding) 
                                                            ? 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)'
                                                            : 'transparent',
                                                        transition: 'all 0.3s ease',
                                                        userSelect: 'none',
                                                        '&:hover': {
                                                            borderColor: '#667eea',
                                                            background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%)',
                                                            transform: 'translateY(-4px)',
                                                            boxShadow: `0 8px 20px ${alpha('#667eea', 0.2)}`,
                                                        }
                                                    }}
                                                >
                                                    <FormControlLabel
                                                        control={
                                                            <Checkbox
                                                                checked={visual.includes(finding)}
                                                                onChange={() => toggleVisual(finding)}
                                                                sx={{
                                                                    color: '#667eea',
                                                                    '&.Mui-checked': { color: '#667eea' }
                                                                }}
                                                            />
                                                        }
                                                        label={
                                                            <Typography fontWeight={700} fontSize="1rem">
                                                                {finding}
                                                            </Typography>
                                                        }
                                                        sx={{ m: 0, width: '100%' }}
                                                    />
                                                </Paper>
                                            </Grid>
                                        ))}
                                    </Grid>
                                </CardContent>
                            </Card>
                        </Grow>
                    </Grid>

                    {/* VIA Test */}
                    <Grid item xs={12}>
                        <Grow in timeout={1000}>
                            <Card
                                elevation={0}
                                sx={{
                                    borderRadius: 4,
                                    background: 'rgba(255, 255, 255, 0.98)',
                                    backdropFilter: 'blur(20px)',
                                    boxShadow: `0 8px 32px ${alpha('#000', 0.1)}`,
                                    overflow: 'hidden',
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        boxShadow: `0 12px 40px ${alpha('#f093fb', 0.15)}`,
                                    }
                                }}
                            >
                                <Box
                                    sx={{
                                        background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                                        p: { xs: 1.5, md: 2 },
                                    }}
                                >
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                        <Box
                                            sx={{
                                                display: 'inline-flex',
                                                p: 1,
                                                borderRadius: 2,
                                                background: 'rgba(255, 255, 255, 0.25)',
                                            }}
                                        >
                                            <ScienceIcon sx={{ fontSize: 24, color: 'white' }} />
                                        </Box>
                                        <Box>
                                            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'white', lineHeight: 1.2 }}>
                                                V.I.A Test Results
                                            </Typography>
                                            <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                                                Findings after application of 5% acetic acid (one minute)
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Box>
                                <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
                                    <FormControl component="fieldset" fullWidth>
                                        <Grid container spacing={2}>
                                            {['Negative', 'Positive', 'Invasive/Cancer'].map(option => (
                                                <Grid item xs={12} sm={4} key={option}>
                                                    <Paper
                                                        elevation={0}
                                                        onClick={() => setVia(option)}
                                                        sx={{
                                                            p: 1,
                                                            borderRadius: 1.5,
                                                            border: '1px solid',
                                                            borderColor: via === option ? '#f093fb' : alpha('#f093fb', 0.2),
                                                            background: via === option 
                                                                ? 'linear-gradient(135deg, rgba(240, 147, 251, 0.1) 0%, rgba(245, 87, 108, 0.1) 100%)'
                                                                : 'transparent',
                                                            cursor: 'pointer',
                                                            transition: 'all 0.3s ease',
                                                            userSelect: 'none',
                                                            '&:hover': {
                                                                borderColor: '#f093fb',
                                                                background: 'linear-gradient(135deg, rgba(240, 147, 251, 0.05) 0%, rgba(245, 87, 108, 0.05) 100%)',
                                                                transform: 'translateY(-2px)',
                                                                boxShadow: `0 4px 12px ${alpha('#f093fb', 0.2)}`,
                                                            }
                                                        }}
                                                    >
                                                        <FormControlLabel
                                                            value={option}
                                                            control={
                                                                <Radio 
                                                                    checked={via === option}
                                                                    sx={{ 
                                                                        color: '#f093fb', 
                                                                        '&.Mui-checked': { color: '#f093fb' } 
                                                                    }} 
                                                                />
                                                            }
                                                            label={
                                                                <Typography 
                                                                    fontWeight={via === option ? 700 : 600}
                                                                    fontSize="0.95rem"
                                                                    color={via === option ? '#f093fb' : 'text.primary'}
                                                                >
                                                                    {option}
                                                                </Typography>
                                                            }
                                                            sx={{ m: 0, width: '100%' }}
                                                        />
                                                    </Paper>
                                                </Grid>
                                            ))}
                                        </Grid>
                                    </FormControl>

                                    {via === 'Positive' && (
                                        <Box
                                            sx={{
                                                mt: 2.5,
                                                p: { xs: 1.5, md: 2 },
                                                bgcolor: alpha('#f093fb', 0.05),
                                                borderRadius: 1.5,
                                                border: '1px solid',
                                                borderColor: alpha('#f093fb', 0.2),
                                            }}
                                        >
                                            <Typography variant="subtitle2" sx={{ mb: 2, color: '#f093fb', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <ScienceIcon fontSize="small" /> Additional Details for Positive Result
                                            </Typography>

                                            <Grid container spacing={2}>
                                                <Grid item xs={12}>
                                                    <FormLabel component="legend" sx={{ mb: 1.5, fontWeight: 600, fontSize: '0.9rem' }}>
                                                        Does the acetowhite lesion extend into the endocervical canal?
                                                    </FormLabel>
                                                    <RadioGroup
                                                        row
                                                        value={extendsEndo}
                                                        onChange={(e) => setExtendsEndo(e.target.value)}
                                                        sx={{ gap: 2 }}
                                                    >
                                                        {['Yes', 'No'].map(opt => (
                                                            <Paper
                                                                key={opt}
                                                                elevation={0}
                                                                onClick={() => setExtendsEndo(opt)}
                                                                sx={{
                                                                    px: 1.5,
                                                                    py: 0.75,
                                                                    borderRadius: 1.5,
                                                                    border: '1px solid',
                                                                    borderColor: extendsEndo === opt ? '#f093fb' : alpha('#f093fb', 0.2),
                                                                    background: extendsEndo === opt ? alpha('#f093fb', 0.1) : 'white',
                                                                    cursor: 'pointer',
                                                                    transition: 'all 0.2s ease',
                                                                    userSelect: 'none',
                                                                    '&:hover': {
                                                                        borderColor: '#f093fb',
                                                                    }
                                                                }}
                                                            >
                                                                <FormControlLabel 
                                                                    value={opt} 
                                                                    control={<Radio sx={{ color: '#f093fb', '&.Mui-checked': { color: '#f093fb' } }} />} 
                                                                    label={<Typography fontWeight={600} fontSize="0.9rem">{opt}</Typography>}
                                                                    sx={{ m: 0 }}
                                                                />
                                                            </Paper>
                                                        ))}
                                                    </RadioGroup>
                                                </Grid>

                                                <Grid item xs={12}>
                                                    <FormLabel component="legend" sx={{ mb: 1.5, fontWeight: 600, fontSize: '0.9rem' }}>
                                                        How many quadrants are involved?
                                                    </FormLabel>
                                                    <RadioGroup
                                                        row
                                                        value={quadrantCount}
                                                        onChange={(e) => {
                                                            setQuadrantCount(e.target.value);
                                                            setQuadrantSelected([]);
                                                        }}
                                                        sx={{ gap: 2 }}
                                                    >
                                                        {[
                                                            { value: 'TwoOrLess', label: 'Two or Less' },
                                                            { value: 'Three', label: 'Three' },
                                                            { value: 'Four', label: 'Four' }
                                                        ].map(opt => (
                                                            <Paper
                                                                key={opt.value}
                                                                elevation={0}
                                                                onClick={() => {
                                                                    setQuadrantCount(opt.value);
                                                                    setQuadrantSelected([]);
                                                                }}
                                                                sx={{
                                                                    px: 1.5,
                                                                    py: 0.75,
                                                                    borderRadius: 1.5,
                                                                    border: '1px solid',
                                                                    borderColor: quadrantCount === opt.value ? '#f093fb' : alpha('#f093fb', 0.2),
                                                                    background: quadrantCount === opt.value ? alpha('#f093fb', 0.1) : 'white',
                                                                    cursor: 'pointer',
                                                                    transition: 'all 0.2s ease',
                                                                    userSelect: 'none',
                                                                    '&:hover': {
                                                                        borderColor: '#f093fb',
                                                                    }
                                                                }}
                                                            >
                                                                <FormControlLabel 
                                                                    value={opt.value} 
                                                                    control={<Radio sx={{ color: '#f093fb', '&.Mui-checked': { color: '#f093fb' } }} />} 
                                                                    label={<Typography fontWeight={600} fontSize="0.9rem">{opt.label}</Typography>}
                                                                    sx={{ m: 0 }}
                                                                />
                                                            </Paper>
                                                        ))}
                                                    </RadioGroup>
                                                </Grid>

                                                <Grid item xs={12}>
                                                    <FormLabel component="legend" sx={{ mb: 1.5, fontWeight: 600, fontSize: '0.9rem' }}>
                                                        Which quadrants are involved?
                                                    </FormLabel>
                                                    <Grid container spacing={2}>
                                                        {['IA', 'IB', 'IIA', 'IIB', 'IIIA', 'IIIB', 'IVA', 'IVB'].map(q => (
                                                            <Grid item xs={6} sm={3} key={q}>
                                                                <Paper
                                                                    elevation={0}
                                                                    sx={{
                                                                        p: 1,
                                                                        borderRadius: 1.5,
                                                                        border: '1px solid',
                                                                        borderColor: quadrantSelected.includes(q) ? '#f093fb' : alpha('#f093fb', 0.2),
                                                                        background: quadrantSelected.includes(q) ? alpha('#f093fb', 0.1) : 'white',
                                                                        transition: 'all 0.2s ease',
                                                                        userSelect: 'none',
                                                                        '&:hover': {
                                                                            borderColor: '#f093fb',
                                                                            transform: 'scale(1.05)',
                                                                        }
                                                                    }}
                                                                >
                                                                    <FormControlLabel
                                                                        control={
                                                                            <Checkbox
                                                                                checked={quadrantSelected.includes(q)}
                                                                                onChange={() => toggleQuadrant(q)}
                                                                                sx={{
                                                                                    color: '#f093fb',
                                                                                    '&.Mui-checked': { color: '#f093fb' }
                                                                                }}
                                                                            />
                                                                        }
                                                                        label={<Typography fontWeight={600} fontSize="0.95rem">{q}</Typography>}
                                                                        sx={{ m: 0, width: '100%' }}
                                                                    />
                                                                </Paper>
                                                            </Grid>
                                                        ))}
                                                    </Grid>
                                                </Grid>
                                            </Grid>
                                        </Box>
                                    )}
                                </CardContent>
                            </Card>
                        </Grow>
                    </Grid>

                    {/* Biopsy */}
                    <Grid item xs={12} md={6}>
                        <Grow in timeout={1100}>
                            <Card
                                elevation={0}
                                sx={{
                                    borderRadius: 4,
                                    background: 'rgba(255, 255, 255, 0.98)',
                                    backdropFilter: 'blur(20px)',
                                    boxShadow: `0 8px 32px ${alpha('#000', 0.1)}`,
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        boxShadow: `0 12px 40px ${alpha('#764ba2', 0.15)}`,
                                    }
                                }}
                            >
                                <Box
                                    sx={{
                                        background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                                        p: { xs: 1.5, md: 2 },
                                    }}
                                >
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                        <Box
                                            sx={{
                                                display: 'inline-flex',
                                                p: 1,
                                                borderRadius: 2,
                                                background: 'rgba(255, 255, 255, 0.25)',
                                            }}
                                        >
                                            <ScienceIcon sx={{ fontSize: 24, color: 'white' }} />
                                        </Box>
                                        <Box>
                                            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'white', lineHeight: 1.2 }}>
                                                Biopsy Information
                                            </Typography>
                                            <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                                                If applicable, provide details
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Box>
                                <CardContent sx={{ p: { xs: 2, md: 2.5 }, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                                    <Paper
                                        elevation={0}
                                        onClick={() => setBiopsyTaken(!biopsyTaken)}
                                        sx={{
                                            p: 1,
                                            borderRadius: 1.5,
                                            border: '1px solid',
                                            borderColor: biopsyTaken ? '#764ba2' : alpha('#764ba2', 0.2),
                                            background: biopsyTaken 
                                                ? 'linear-gradient(135deg, rgba(118, 75, 162, 0.1) 0%, rgba(102, 126, 234, 0.1) 100%)'
                                                : 'transparent',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s ease',
                                            userSelect: 'none',
                                            '&:hover': {
                                                borderColor: '#764ba2',
                                                background: 'linear-gradient(135deg, rgba(118, 75, 162, 0.05) 0%, rgba(102, 126, 234, 0.05) 100%)',
                                                transform: 'translateY(-2px)',
                                                boxShadow: `0 8px 20px ${alpha('#764ba2', 0.2)}`,
                                            }
                                        }}
                                    >
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={biopsyTaken}
                                                    onChange={(e) => setBiopsyTaken(e.target.checked)}
                                                    sx={{
                                                        color: '#764ba2',
                                                        '&.Mui-checked': { color: '#764ba2' }
                                                    }}
                                                />
                                            }
                                            label={
                                                <Typography fontWeight={700} fontSize="1.05rem">
                                                    Biopsy taken? (If yes, mark site in diagram with k)
                                                </Typography>
                                            }
                                            sx={{ m: 0, width: '100%' }}
                                        />
                                    </Paper>

                                    {biopsyTaken && (
                                        <Paper
                                            elevation={0}
                                            sx={{
                                                mt: 2,
                                                p: 1.5,
                                                bgcolor: alpha('#764ba2', 0.05),
                                                borderRadius: 1.5,
                                                border: '1px solid',
                                                borderColor: alpha('#764ba2', 0.2),
                                                height: '150px',
                                                width: '100%',
                                            }}
                                        >
                                            <FormLabel sx={{ mb: 1.5, fontWeight: 700, fontSize: '1rem', color: '#764ba2', display: 'block' }}>
                                                Biopsy Site Details
                                            </FormLabel>
                                            <TextField
                                                fullWidth
                                                multiline
                                                rows={3}
                                                value={biopsySiteNotes}
                                                onChange={(e) => setBiopsySiteNotes(e.target.value)}
                                                placeholder="Describe biopsy site (e.g. 3 o'clock on cervix) and any additional observations..."
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        borderRadius: 1.5,
                                                        background: 'white',
                                                        '&:hover fieldset': {
                                                            borderColor: '#764ba2',
                                                        },
                                                        '&.Mui-focused fieldset': {
                                                            borderColor: '#764ba2',
                                                            borderWidth: 2
                                                        }
                                                    }
                                                }}
                                            />
                                        </Paper>
                                    )}
                                </CardContent>
                            </Card>
                        </Grow>
                    </Grid>

                    {/* Actions Taken */}
                    <Grid item xs={12} md={6}>
                        <Grow in timeout={1200}>
                            <Card
                                elevation={0}
                                sx={{
                                    borderRadius: 4,
                                    background: 'rgba(255, 255, 255, 0.98)',
                                    backdropFilter: 'blur(20px)',
                                    boxShadow: `0 8px 32px ${alpha('#000', 0.1)}`,
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        boxShadow: `0 12px 40px ${alpha('#4facfe', 0.15)}`,
                                    }
                                }}
                            >
                                <Box
                                    sx={{
                                        background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                                        p: { xs: 1.5, md: 2 },
                                    }}
                                >
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                        <Box
                                            sx={{
                                                display: 'inline-flex',
                                                p: 1,
                                                borderRadius: 2,
                                                background: 'rgba(255, 255, 255, 0.25)',
                                            }}
                                        >
                                            <LocalHospitalIcon sx={{ fontSize: 24, color: 'white' }} />
                                        </Box>
                                        <Box>
                                            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'white', lineHeight: 1.2 }}>
                                                Actions Taken
                                            </Typography>
                                            <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                                                Select all applicable actions
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Box>
                                <CardContent sx={{ p: { xs: 2, md: 2.5 }, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                                    <Grid container spacing={2}>
                                        {[
                                            { value: 'Follow5Years', label: 'Advised follow up after Five Years' },
                                            { value: 'MedCervicitis', label: 'Advised medication for cervicitis and follow up after six months' },
                                            { value: 'ImmediateTreatment', label: 'Referred for immediate treatment' },
                                            { value: 'Cryotherapy', label: 'Cryotherapy done' },
                                            { value: 'Others', label: 'Others (Specify below)' }
                                        ].map(action => (
                                            <Grid item xs={12} key={action.value}>
                                                <Paper
                                                    elevation={0}
                                                    sx={{
                                                        p: 1,
                                                        borderRadius: 1.5,
                                                        border: '1px solid',
                                                        borderColor: actions.includes(action.value) ? '#4facfe' : alpha('#4facfe', 0.2),
                                                        background: actions.includes(action.value) 
                                                            ? 'linear-gradient(135deg, rgba(79, 172, 254, 0.1) 0%, rgba(0, 242, 254, 0.1) 100%)'
                                                            : 'transparent',
                                                        transition: 'all 0.3s ease',
                                                        userSelect: 'none',
                                                        '&:hover': {
                                                            borderColor: '#4facfe',
                                                            background: 'linear-gradient(135deg, rgba(79, 172, 254, 0.05) 0%, rgba(0, 242, 254, 0.05) 100%)',
                                                            transform: 'translateY(-2px)',
                                                            boxShadow: `0 4px 12px ${alpha('#4facfe', 0.15)}`,
                                                        }
                                                    }}
                                                >
                                                    <FormControlLabel
                                                        control={
                                                            <Checkbox
                                                                checked={actions.includes(action.value)}
                                                                onChange={() => toggleAction(action.value)}
                                                                sx={{
                                                                    color: '#4facfe',
                                                                    '&.Mui-checked': { color: '#4facfe' }
                                                                }}
                                                            />
                                                        }
                                                        label={
                                                            <Typography fontWeight={600} fontSize="0.9rem">
                                                                {action.label}
                                                            </Typography>
                                                        }
                                                        sx={{ m: 0, width: '100%' }}
                                                    />
                                                </Paper>
                                            </Grid>
                                        ))}
                                    </Grid>

                                    {actions.includes('Others') && (
                                        <Box
                                            sx={{
                                                mt: 2,
                                                p: 1.5,
                                                bgcolor: alpha('#4facfe', 0.05),
                                                borderRadius: 1.5,
                                                border: '1px solid',
                                                borderColor: alpha('#4facfe', 0.2),
                                            }}
                                        >
                                            <FormLabel sx={{ mb: 2, fontWeight: 700, fontSize: '1rem', color: '#4facfe', display: 'block' }}>
                                                Please specify other actions
                                            </FormLabel>
                                            <TextField
                                                fullWidth
                                                multiline
                                                rows={2}
                                                value={otherActionText}
                                                onChange={(e) => setOtherActionText(e.target.value)}
                                                placeholder="Describe any other actions taken..."
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        borderRadius: 2,
                                                        background: 'white',
                                                        '&:hover fieldset': {
                                                            borderColor: '#4facfe',
                                                        },
                                                        '&.Mui-focused fieldset': {
                                                            borderColor: '#4facfe',
                                                            borderWidth: 2
                                                        }
                                                    }
                                                }}
                                            />
                                        </Box>
                                    )}
                                </CardContent>
                            </Card>
                        </Grow>
                    </Grid>
                </Grid>

                {/* Submit Buttons */}
                <Box sx={{ mt: { xs: 3, md: 3 } }}>
                    <Fade in timeout={1300}>
                        <Card
                            elevation={0}
                            sx={{
                                borderRadius: 3,
                                background: 'rgba(255, 255, 255, 0.98)',
                                backdropFilter: 'blur(20px)',
                                boxShadow: `0 8px 32px ${alpha('#000', 0.1)}`,
                                overflow: 'hidden',
                            }}
                        >
                            <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
                                <Grid container spacing={2} justifyContent="flex-end">
                                    <Grid item xs={12} sm={6} md={3}>
                                        <Button
                                            fullWidth
                                            variant="outlined"
                                            onClick={() => navigate(-1)}
                                            disabled={submitting}
                                            startIcon={<ArrowBackIcon />}
                                            sx={{
                                                py: 1.5,
                                                borderRadius: 2,
                                                borderWidth: 2,
                                                borderColor: alpha('#667eea', 0.3),
                                                color: '#667eea',
                                                fontWeight: 600,
                                                fontSize: '0.95rem',
                                                textTransform: 'none',
                                                transition: 'all 0.3s ease',
                                                '&:hover': {
                                                    borderWidth: 2,
                                                    borderColor: '#667eea',
                                                    background: alpha('#667eea', 0.05),
                                                    transform: 'translateY(-2px)',
                                                    boxShadow: `0 8px 20px ${alpha('#667eea', 0.2)}`,
                                                },
                                                '&:disabled': {
                                                    borderColor: alpha('#667eea', 0.2),
                                                    color: alpha('#667eea', 0.5),
                                                }
                                            }}
                                        >
                                            Cancel
                                        </Button>
                                    </Grid>
                                    <Grid item xs={12} sm={6} md={3}>
                                        <Button
                                            fullWidth
                                            variant="contained"
                                            onClick={handleSubmit}
                                            disabled={submitting}
                                            startIcon={submitting ? <CircularProgress size={18} sx={{ color: 'white' }} /> : <SaveIcon />}
                                            sx={{
                                                py: 1.5,
                                                borderRadius: 2,
                                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                color: 'white',
                                                fontWeight: 600,
                                                fontSize: '0.95rem',
                                                textTransform: 'none',
                                                boxShadow: `0 8px 24px ${alpha('#667eea', 0.35)}`,
                                                transition: 'all 0.3s ease',
                                                '&:hover': {
                                                    background: 'linear-gradient(135deg, #5568d3 0%, #6a408b 100%)',
                                                    transform: 'translateY(-3px)',
                                                    boxShadow: `0 12px 32px ${alpha('#667eea', 0.45)}`,
                                                },
                                                '&:disabled': {
                                                    background: alpha('#667eea', 0.3),
                                                    color: alpha('#fff', 0.6),
                                                }
                                            }}
                                        >
                                            {submitting ? 'Submitting...' : 'Submit Examination'}
                                        </Button>
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </Fade>

                    {/* Exam Detail Dialog */}
                    <Dialog
                        open={openDetailDialog}
                        onClose={() => setOpenDetailDialog(false)}
                        maxWidth="md"
                        fullWidth
                        PaperProps={{
                            sx: {
                                borderRadius: 4,
                                background: 'rgba(255, 255, 255, 0.98)',
                            }
                        }}
                    >
                        <DialogTitle
                            sx={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                p: 3,
                                color: 'white',
                            }}
                        >
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                                    Examination Details
                                </Typography>
                                <IconButton
                                    onClick={() => setOpenDetailDialog(false)}
                                    sx={{
                                        color: 'white',
                                        '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' }
                                    }}
                                >
                                    <CloseIcon />
                                </IconButton>
                            </Box>
                        </DialogTitle>
                        <DialogContent sx={{ p: 4 }}>
                            {selectedExam && (
                                <Box>
                                    {selectedExam.exam_date && (
                                        <Box sx={{ mb: 3, pb: 2, borderBottom: `1px solid ${alpha('#000', 0.1)}` }}>
                                            <Typography variant="caption" color="text.secondary" gutterBottom>
                                                Examination Date & Time
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600}>
                                                {new Date(selectedExam.exam_date).toLocaleDateString('en-IN', {
                                                    day: '2-digit',
                                                    month: 'long',
                                                    year: 'numeric'
                                                })} at {new Date(selectedExam.exam_date).toLocaleTimeString('en-IN', {
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                    hour12: true
                                                })}
                                            </Typography>
                                        </Box>
                                    )}

                                    {selectedExam.visual_findings && (
                                        <Box sx={{ mb: 3 }}>
                                            <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                                                Visual Findings
                                            </Typography>
                                            <Grid container spacing={1}>
                                                {['Nabothian', 'Leukoplakia', 'Polyp', 'AnyGrowth'].map(finding => {
                                                    const findings = safeParseVisual(selectedExam.visual_findings);
                                                    return (
                                                        <Grid item xs={6} key={finding}>
                                                            <FormControlLabel
                                                                control={
                                                                    <Checkbox
                                                                        checked={findings.includes(finding)}
                                                                        disabled
                                                                    />
                                                                }
                                                                label={finding}
                                                            />
                                                        </Grid>
                                                    );
                                                })}
                                            </Grid>
                                        </Box>
                                    )}

                                    {selectedExam.via_result && (
                                        <Box sx={{ mb: 3 }}>
                                            <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                                                VIA Test Result
                                            </Typography>
                                            <FormControl component="fieldset">
                                                <RadioGroup value={selectedExam.via_result}>
                                                    {['Negative', 'Positive', 'Invasive/Cancer'].map(option => (
                                                        <FormControlLabel
                                                            key={option}
                                                            value={option}
                                                            control={<Radio disabled />}
                                                            label={option}
                                                        />
                                                    ))}
                                                </RadioGroup>
                                            </FormControl>
                                        </Box>
                                    )}

                                    {selectedExam.via_result === 'Positive' && (
                                        <Box sx={{ mb: 3, p: 2, bgcolor: alpha('#f093fb', 0.05), borderRadius: 2 }}>
                                            <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                                                VIA Positive Details
                                            </Typography>
                                            
                                            <Box sx={{ mb: 2 }}>
                                                <Typography variant="caption" color="text.secondary" gutterBottom>
                                                    Does the acetowhite lesion extend into the endocervical canal?
                                                </Typography>
                                                <FormControl component="fieldset" sx={{ mt: 1 }}>
                                                    <RadioGroup value={selectedExam.extends_endo || 'No'} row>
                                                        {['Yes', 'No'].map(option => (
                                                            <FormControlLabel
                                                                key={option}
                                                                value={option}
                                                                control={<Radio disabled />}
                                                                label={option}
                                                            />
                                                        ))}
                                                    </RadioGroup>
                                                </FormControl>
                                            </Box>

                                            <Box sx={{ mb: 2 }}>
                                                <Typography variant="caption" color="text.secondary" gutterBottom>
                                                    How many quadrants?
                                                </Typography>
                                                <FormControl component="fieldset" sx={{ mt: 1 }}>
                                                    <RadioGroup value={selectedExam.quadrant_count || 'TwoOrLess'} row>
                                                        <FormControlLabel
                                                            value="TwoOrLess"
                                                            control={<Radio disabled />}
                                                            label="2 or less"
                                                        />
                                                        <FormControlLabel
                                                            value="ThreeOrFour"
                                                            control={<Radio disabled />}
                                                            label="3 or 4"
                                                        />
                                                    </RadioGroup>
                                                </FormControl>
                                            </Box>

                                            <Box>
                                                <Typography variant="caption" color="text.secondary" gutterBottom>
                                                    Select Quadrants
                                                </Typography>
                                                <Grid container spacing={1} sx={{ mt: 1 }}>
                                                    {['IA', 'IB', 'IIA', 'IIB', 'IIIA', 'IIIB', 'IVA', 'IVB'].map(q => {
                                                        const selectedQuadrants = selectedExam.quadrant_selected 
                                                            ? (typeof selectedExam.quadrant_selected === 'string' 
                                                                ? JSON.parse(selectedExam.quadrant_selected || '[]') 
                                                                : selectedExam.quadrant_selected)
                                                            : [];
                                                        return (
                                                            <Grid item xs={3} key={q}>
                                                                <FormControlLabel
                                                                    control={
                                                                        <Checkbox
                                                                            checked={selectedQuadrants.includes(q)}
                                                                            disabled
                                                                        />
                                                                    }
                                                                    label={q}
                                                                />
                                                            </Grid>
                                                        );
                                                    })}
                                                </Grid>
                                            </Box>
                                        </Box>
                                    )}

                                    <Box sx={{ mb: 3 }}>
                                        <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                                            Biopsy Information
                                        </Typography>
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={!!selectedExam.biopsy_taken}
                                                    disabled
                                                />
                                            }
                                            label="Biopsy taken? (If yes, mark site in diagram with k)"
                                        />
                                        {selectedExam.biopsy_taken && selectedExam.biopsy_site_notes && (
                                            <Box sx={{ mt: 2, p: 2, bgcolor: alpha('#764ba2', 0.05), borderRadius: 2 }}>
                                                <Typography variant="caption" color="text.secondary" gutterBottom>
                                                    Biopsy Site Notes
                                                </Typography>
                                                <Typography variant="body2" sx={{ mt: 1 }}>
                                                    {selectedExam.biopsy_site_notes}
                                                </Typography>
                                            </Box>
                                        )}
                                    </Box>

                                    <Box sx={{ mb: 3 }}>
                                        <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                                            Actions Taken
                                        </Typography>
                                        <Grid container spacing={1}>
                                            {[
                                                { value: 'Follow5Years', label: 'Follow up after 5 years' },
                                                { value: 'MedCervicitis', label: 'Medication for cervicitis + follow up after 6 months' },
                                                { value: 'ImmediateTreatment', label: 'Referred for immediate treatment' },
                                                { value: 'Cryotherapy', label: 'Cryotherapy done' },
                                                { value: 'Others', label: 'Others (Specify below)' }
                                            ].map(action => {
                                                const actions = safeParseActions(selectedExam.actions_taken || '[]');
                                                return (
                                                    <Grid item xs={12} key={action.value}>
                                                        <FormControlLabel
                                                            control={
                                                                <Checkbox
                                                                    checked={actions.includes(action.value)}
                                                                    disabled
                                                                />
                                                            }
                                                            label={action.label}
                                                        />
                                                    </Grid>
                                                );
                                            })}
                                        </Grid>
                                        {(selectedExam.other_action_text || selectedExam.actions_other_text) && (
                                            <Box sx={{ mt: 2, p: 2, bgcolor: alpha('#4facfe', 0.05), borderRadius: 2, border: `1px solid ${alpha('#4facfe', 0.2)}` }}>
                                                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }} gutterBottom>
                                                    Please specify other actions
                                                </Typography>
                                                <Typography variant="body2" sx={{ mt: 1 }}>
                                                    {selectedExam.other_action_text || selectedExam.actions_other_text}
                                                </Typography>
                                            </Box>
                                        )}
                                    </Box>
                                </Box>
                            )}
                        </DialogContent>
                    </Dialog>
                </Box>
            </Container>
        </Box>
    );
}
