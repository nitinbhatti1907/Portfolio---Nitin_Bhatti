// src/pages/alldashboard.js
import React, { useRef, useEffect, useState } from 'react';
import styled from 'styled-components';
import { Helmet } from 'react-helmet';
import { Layout } from '@components';
import { Icon } from '@components/icons';
import { srConfig } from '@config';
import sr from '@utils/sr';
import { usePrefersReducedMotion } from '@hooks';

const PageWrap = styled.main`
  max-width: 1200px;
  margin: 0 auto;

  /* add horizontal padding so content doesn't touch the edge */
  padding: clamp(56px, 7vw, 84px) 20px 96px;

  h1.big-heading {
    margin: 0 0 10px;
    line-height: 1.08;
  }

  p.subtitle {
    margin: 0 0 28px;
    color: var(--green);
    font-family: var(--font-mono);
  }

  @media (max-width: 768px) {
    /* a bit tighter on very small screens, but still padded */
    padding: 48px 16px 72px;

    p.subtitle {
      margin-bottom: 22px;
    }
  }
`;

/* 🔹 Filter / tabs row */
const FilterBar = styled.div`
  margin: 6px 0 18px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;

  @media (max-width: 768px) {
    margin-bottom: 14px;
  }

  @media (max-width: 600px) {
    gap: 8px;
    overflow-x: auto;
    padding-bottom: 4px;
  }

  button {
    position: relative;
    padding: 6px 14px;
    border-radius: 999px;
    border: 1px solid rgba(148, 163, 184, 0.45);
    background: transparent;
    color: var(--slate);
    font-family: var(--font-mono);
    font-size: var(--fz-xxs);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    cursor: pointer;
    white-space: nowrap;
    transition:
      background 0.22s ease,
      color 0.22s ease,
      border-color 0.22s ease,
      box-shadow 0.22s ease;
  }

  button[data-active='true'] {
    color: #020617;
    border-color: rgba(34, 211, 238, 0.95);
    background: radial-gradient(
      circle at 10% 0%,
      rgba(56, 189, 248, 0.4),
      rgba(34, 211, 238, 0.98)
    );
    box-shadow: 0 0 16px rgba(34, 211, 238, 0.4);
  }

  button:hover:not([data-active='true']),
  button:focus-visible:not([data-active='true']) {
    border-color: rgba(148, 163, 184, 0.85);
    color: var(--lightest-slate);
    outline: none;
  }

  @media (max-width: 600px) {
    button {
      padding: 4px 10px;
      font-size: 9px;
      letter-spacing: 0.06em;
    }
  }
`;

const TableWrap = styled.div`
  /* desktop / large screens: stretch slightly past content to match Archive vibe */
  margin: 90px -20px 0;

  /* small & medium screens: no negative margin → no horizontal scroll */
  @media (max-width: 1200px) {
    margin: 50px 0 0;
    max-width: 100%;
    overflow-x: hidden;
  }

  table {
    width: 100%;
    border-collapse: collapse;

    .hide-on-mobile {
      @media (max-width: 768px) {
        display: none;
      }
    }

    thead tr {
      border-bottom: 1px solid rgba(148, 163, 184, 0.7);
    }

    tbody tr {
      &:hover,
      &:focus {
        background-color: var(--light-navy);
      }
    }

    th,
    td {
      padding: 10px;
      text-align: left;

      &:first-child {
        padding-left: 20px;

        @media (max-width: 768px) {
          padding-left: 10px;
        }
      }
      &:last-child {
        padding-right: 20px;

        @media (max-width: 768px) {
          padding-right: 10px;
        }
      }

      svg {
        width: 20px;
        height: 20px;
      }
    }

    tr {
      cursor: default;

      td:first-child {
        border-top-left-radius: var(--border-radius);
        border-bottom-left-radius: var(--border-radius);
      }
      td:last-child {
        border-top-right-radius: var(--border-radius);
        border-bottom-right-radius: var(--border-radius);
      }
    }

    td {
      &.series {
        padding-right: 20px;
        color: var(--green);
        font-family: var(--font-mono);

        @media (max-width: 768px) {
          padding-right: 10px;
          font-size: var(--fz-sm);
        }
      }

      &.tool {
        color: var(--green);
        font-family: var(--font-mono);
        font-size: var(--fz-xs);
      }

      &.title {
        padding-top: 15px;
        padding-right: 20px;
        color: var(--lightest-slate);
        font-size: var(--fz-xl);
        font-weight: 600;
        line-height: 1.25;
        white-space: nowrap;

        @media (max-width: 1024px) {
          white-space: normal;
        }
      }

      &.tags {
        font-size: var(--fz-xxs);
        font-family: var(--font-mono);
        line-height: 1.5;

        .separator {
          margin: 0 5px;
        }
        span {
          display: inline-block;
        }
      }

      &.links {
        min-width: 100px;

        div {
          display: flex;
          align-items: center;

          a {
            ${({ theme }) => theme.mixins.flexCenter};
            flex-shrink: 0;
          }

          a + a {
            margin-left: 10px;
          }

          .preview-count {
            margin-left: 4px;
            font-family: var(--font-mono);
            font-size: var(--fz-xxs);
            color: var(--green);
          }
        }
      }
    }
  }
`;

/* Dashboard gallery: Power BI screenshots are hosted publicly on GitHub. */
const rows = [
  {
    series: '01',
    tool: 'Power BI',
    title: 'AWS Serverless Sales Analytics',
    tags: 'S3 · Lambda · Glue · Athena · Power BI',
    github: 'https://github.com/nitinbhatti1907/Data-Analytics-Power-BI-Portfolio/tree/master/AWS-Serverless-ETL-Sales-Analytics',
    views: [
      { label: 'Dashboard screenshot', href: 'https://raw.githubusercontent.com/nitinbhatti1907/Data-Analytics-Power-BI-Portfolio/master/AWS-Serverless-ETL-Sales-Analytics/Images/Dashboard.png' },
    ],
  },
  {
    series: '02',
    tool: 'Power BI',
    title: 'Financial Data Warehouse Analytics',
    tags: 'SQL Server · SSIS · ETL · DAX',
    github: 'https://github.com/nitinbhatti1907/Data-Analytics-Power-BI-Portfolio/tree/master/Financial-Data-Warehouse-SSIS-PowerBI',
    views: [
      { label: 'Dashboard screenshot', href: 'https://raw.githubusercontent.com/nitinbhatti1907/Data-Analytics-Power-BI-Portfolio/master/Financial-Data-Warehouse-SSIS-PowerBI/Images/Dashboard.png' },
    ],
  },
  {
    series: '03',
    tool: 'Power BI',
    title: 'Retail Analytics - Azure Synapse',
    tags: 'PySpark · Medallion · Power BI',
    github: 'https://github.com/nitinbhatti1907/Data-Analytics-Power-BI-Portfolio/tree/master/Azure-Synapse-Analytics',
    views: [
      { label: 'Dashboard screenshot', href: 'https://raw.githubusercontent.com/nitinbhatti1907/Data-Analytics-Power-BI-Portfolio/master/Azure-Synapse-Analytics/Images/Home.png' },
    ],
  },
  {
    series: '04',
    tool: 'Power BI',
    title: 'Retail Insights - Azure ADF',
    tags: 'ADF · ADLS Gen2 · DAX · KPIs',
    github: 'https://github.com/nitinbhatti1907/Data-Analytics-Power-BI-Portfolio/tree/master/Retail-Insights-Azure-ADF',
    views: [
      { label: 'Dashboard screenshot', href: 'https://raw.githubusercontent.com/nitinbhatti1907/Data-Analytics-Power-BI-Portfolio/master/Retail-Insights-Azure-ADF/Images/Home.png' },
    ],
  },
  {
    series: '05',
    tool: 'Power BI',
    title: 'Pizza Sales Analysis',
    tags: 'SQL · DAX · KPI Validation',
    github: 'https://github.com/nitinbhatti1907/Data-Analytics-Power-BI-Portfolio/tree/master/Pizza-Sales-Analysis',
    views: [
      { label: 'Home dashboard screenshot', href: 'https://raw.githubusercontent.com/nitinbhatti1907/Data-Analytics-Power-BI-Portfolio/master/Pizza-Sales-Analysis/Images/Home.png' },
      { label: 'Best vs Worst Sellers dashboard screenshot', href: 'https://raw.githubusercontent.com/nitinbhatti1907/Data-Analytics-Power-BI-Portfolio/master/Pizza-Sales-Analysis/Images/Best%20VS%20Worst.png' },
    ],
  },
  {
    series: '06',
    tool: 'Power BI',
    title: 'Sales Insights',
    tags: 'Region · Product · Drilldowns',
    github: 'https://github.com/nitinbhatti1907/Data-Analytics-Power-BI-Portfolio/tree/master/Sales-Insight-Dashboard',
    views: [
      { label: 'Dashboard screenshot', href: 'https://github.com/user-attachments/assets/8c09877c-5c68-4a2c-ad4e-cdacf903fdf6' },
    ],
  },
  {
    series: '07',
    tool: 'Power BI',
    title: 'Personal Finance',
    tags: 'DAX · Data Modeling · Cash Flow',
    github: 'https://github.com/nitinbhatti1907/Data-Analytics-Power-BI-Portfolio/tree/master/Finance-Dashboard',
    views: [
      { label: 'Dashboard screenshot', href: 'https://github.com/user-attachments/assets/5c0dc60c-8980-4148-9885-fa85d5747b18' },
    ],
  },
  {
    series: '08',
    tool: 'Tableau',
    title: 'Climate Dashboard - Canada',
    tags: 'Model Prediction · KPI · Data Preprocessing',
    github: 'https://github.com/nitinbhatti1907/Tableau-Dashboards',
    views: [
      { label: 'Interactive Tableau dashboard', href: 'https://public.tableau.com/app/profile/nitin.pravinbhai.bhatti/viz/DataNorth/ClimateDashboard' },
    ],
  },
];

export default function AllDashboards({ location }) {
  const revealTitle = useRef(null);
  const revealTable = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  // 🔹 filter state
  const [activeTool, setActiveTool] = useState('All');

  // tools list is derived from data → adding a new tool auto-creates a tab
  const toolFilters = ['All', ...Array.from(new Set(rows.map((r) => r.tool)))];

  // rows to show under current filter
  const visibleRows =
    activeTool === 'All' ? rows : rows.filter((r) => r.tool === activeTool);

  useEffect(() => {
    if (prefersReducedMotion) return;
    sr.reveal(revealTitle.current, srConfig());
    sr.reveal(revealTable.current, srConfig(200, 0));
  }, [prefersReducedMotion]);

  return (
    <Layout location={location}>
      <Helmet title="All Dashboards" />
      <PageWrap>
        <header ref={revealTitle}>
          <h1 className="big-heading">All Dashboards</h1>
          <p className="subtitle">A compact list of visuals I’ve built</p>
        </header>

        {/* 🔹 Filter / tabs */}
        <FilterBar>
          {toolFilters.map(label => (
            <button
              key={label}
              type="button"
              data-active={activeTool === label}
              onClick={() => setActiveTool(label)}
            >
              {label === 'All' ? 'All tools' : label}
            </button>
          ))}
        </FilterBar>

        <TableWrap ref={revealTable}>
          <table>
            <thead>
              <tr>
                <th>Series</th>
                <th className="hide-on-mobile">Tool</th>
                <th>Title</th>
                <th className="hide-on-mobile">Focus / Tags</th>
                <th>Link</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((r, i) => (
                <tr key={`${r.series}-${i}`}>
                  <td className="overline series">{r.series}</td>
                  <td className="tool hide-on-mobile">{r.tool}</td>
                  <td className="title">
                    {r.title}
                    {r.views.length > 1 && (
                      <small style={{ display: 'block', marginTop: 4, color: 'var(--slate)', fontSize: 'var(--fz-xs)', fontWeight: 400 }}>
                        {r.views.length} dashboard pages
                      </small>
                    )}
                  </td>
                  <td className="tags hide-on-mobile">{r.tags}</td>
                  <td className="links">
                    <div className="links-inner">
                      {r.github && (
                        <a
                          className="icon-link"
                          href={r.github}
                          aria-label={`View ${r.title} project on GitHub`}
                          target="_blank"
                          rel="noreferrer"
                          title="GitHub project"
                        >
                          <Icon name="GitHub" />
                        </a>
                      )}
                      {r.views.map((view, index) => (
                        <a
                          key={`${r.series}-preview-${index}`}
                          className="icon-link"
                          href={view.href}
                          aria-label={`View ${r.title}: ${view.label}`}
                          target="_blank"
                          rel="noreferrer"
                          title={view.label}
                        >
                          <Icon name="External" />
                          {r.views.length > 1 && <span className="preview-count">{index + 1}</span>}
                        </a>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      </PageWrap>
    </Layout>
  );
}
