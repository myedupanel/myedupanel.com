"use client";
import React, { useState, useEffect, useCallback } from 'react';
import styles from './FeeExportForm.module.scss';
import { FiDownload, FiInfo, FiCalendar } from 'react-icons/fi';
import api from '@/backend/utils/api';
import * as XLSX from 'xlsx';

// --- Interfaces for Data ---
interface SelectOption {
    id: number | string;
    name: string;
}

interface ClassApiResponse {
    classid: number | string;
    class_name: string;
}

interface TemplateApiResponse {
    id: number | string;
    name: string;
}

interface FilterState {
    classId: number | string;
    templateId: number | string;
    status: string; 
    startDate: string;
    endDate: string;
}

const FeeExportForm = () => {
    const [filters, setFilters] = useState<FilterState>({
        classId: '',
        templateId: '',
        status: 'Paid',
        startDate: '',
        endDate: new Date().toISOString().split('T')[0],
    });

    const [classes, setClasses] = useState<SelectOption[]>([]);
    const [templates, setTemplates] = useState<SelectOption[]>([]);
    const [loading, setLoading] = useState(true);
    const [exporting, setExporting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        try {
            const [classRes, templateRes] = await Promise.all([
                api.get('/classes'),
                api.get('/fees/templates')
            ]);

            const classOptions = (classRes.data || []).map((c: ClassApiResponse) => ({
                id: c.classid,
                name: c.class_name,
            }));
            
            const templateOptions = (templateRes.data || []).map((t: TemplateApiResponse) => ({
                id: t.id,
                name: t.name,
            }));

            setClasses(classOptions);
            setTemplates(templateOptions);
        } catch (err) {
            console.error("Error fetching data:", err);
            setError("Failed to load classes or templates.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
        const { name, value } = e.target;
        const isNumericField = name === 'classId' || name === 'templateId';

        setFilters(prev => ({
            ...prev,
            [name]: isNumericField && value !== "" ? Number(value) : value,
        }));
    };
    
    const handleExport = async () => {
        setError(null);
        setExporting(true);
        
        if (!filters.startDate || !filters.endDate) {
            setError("Please select both Start and End Dates.");
            setExporting(false);
            return;
        }

        const params = new URLSearchParams(filters as any).toString();
        
        try {
            const res = await api.get(`/fees/export-data?${params}`);
            
            if (res.data && res.data.length > 0) {
                 const worksheet = XLSX.utils.json_to_sheet(res.data);
                 const workbook = XLSX.utils.book_new();
                 XLSX.utils.book_append_sheet(workbook, worksheet, "FeeData");
                 XLSX.writeFile(workbook, `Fee_Records_${filters.startDate}_to_${filters.endDate}.xlsx`);
            } else {
                alert("No data found matching your filters.");
            }
        } catch (err: any) {
             setError(err.response?.data?.message || "Export failed.");
        } finally {
            setExporting(false);
        }
    };

    return (
        <div className={styles.exportFormContainer}>
            <div className={styles.section}>
                <div className={styles.sectionHeader}>
                    <FiInfo className={styles.icon} />
                    <h2 className={styles.sectionTitle}>Filter Records for Export</h2>
                </div>
                
                {error && <p className={styles.errorMessage}>{error}</p>}

                <div className={styles.sectionContent}>
                    <div className={styles.filterGroup}>
                        <label htmlFor="classId">Class Filter:</label>
                        <select 
                            name="classId" 
                            id="classId" 
                            value={filters.classId} 
                            onChange={handleFilterChange} 
                            className={styles.selectInput}
                        >
                            <option value="">{loading ? 'Loading...' : 'All Classes'}</option>
                            {classes.map(c => <option value={c.id} key={c.id}>{c.name}</option>)}
                        </select>
                    </div>

                    <div className={styles.filterGroup}>
                        <label htmlFor="templateId">Fee Structure:</label>
                        <select 
                            name="templateId" 
                            id="templateId" 
                            value={filters.templateId} 
                            onChange={handleFilterChange} 
                            className={styles.selectInput}
                        >
                            <option value="">All Templates</option>
                            {templates.map(t => <option value={t.id} key={t.id}>{t.name}</option>)}
                        </select>
                    </div>

                    <div className={styles.filterGroup}>
                        <label htmlFor="status">Record Status:</label>
                        <select name="status" id="status" value={filters.status} onChange={handleFilterChange} className={styles.selectInput}>
                            <option value="All">All Records</option>
                            <option value="Paid">Only Paid</option>
                            <option value="Not Paid">Not Paid</option>
                            <option value="Partial">Partial</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className={styles.section}>
                <div className={styles.sectionHeader}>
                    <FiCalendar className={styles.icon} />
                    <h2 className={styles.sectionTitle}>Date Range</h2>
                </div>
                <div className={styles.sectionContent}>
                    <div className={styles.filterGroup}>
                        <label>Start Date:</label>
                        <input type="date" name="startDate" value={filters.startDate} onChange={handleFilterChange} className={styles.selectInput} />
                    </div>
                    <div className={styles.filterGroup}>
                        <label>End Date:</label>
                        <input type="date" name="endDate" value={filters.endDate} onChange={handleFilterChange} className={styles.selectInput} />
                    </div>
                </div>
            </div>

            <button 
                onClick={handleExport} 
                disabled={exporting} 
                className={styles.exportButton}
            >
                <FiDownload /> {exporting ? 'Exporting...' : 'Download Excel Report'}
            </button>
        </div>
    );
};

export default FeeExportForm;
