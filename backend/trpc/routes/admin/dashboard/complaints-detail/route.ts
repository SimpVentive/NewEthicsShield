import { protectedProcedure, publicProcedure } from '../../../../create-context';
import { z } from "zod";
import { getMySQL } from "../../../../../db/mysql-client";

export const complaintsDetailProcedure = protectedProcedure
  .input(
    z.object({
      filter: z.enum(['all', 'active', 'resolved', 'overdue']),
      timeFilter: z.enum(['7d', '30d', '90d', '1y', 'all']).optional(),
      category: z.string().optional(),
      location: z.string().optional(),
      sortBy: z.enum(['age', 'category', 'location', 'closureTime']).optional(),
    })
  )
  .query(async ({ input }) => {
    const { filter, timeFilter, category, location, sortBy } = input;
    const db = await getMySQL();

    let whereClauses = [`1 = 1`];
    let params: any[] = [];

    // CATEGORY FILTER using JSON_TABLE
    if (category) {
      whereClauses.push(`JSON_CONTAINS(categories, JSON_OBJECT('id', ?), '$')`);
      params.push(category);
    }

    if(timeFilter){
      const daysMap = {
        '7d': 7,
        '30d': 30,
        '90d': 90,
        '1y': 365,
        'all': 9999,
      };
      const days = daysMap[timeFilter];
      whereClauses.push(`DATE(filing_date) >= DATE_SUB(NOW(), INTERVAL ? DAY)`);
      params.push(days);
    }

    if (location) {
      whereClauses.push(`incident_location = ?`);
      params.push(location);
    }

    if (filter === 'active') {
      whereClauses.push(
        `status NOT IN ('closed', 'resolved', 'dismissed', 'withdrawn')`
      );
    } else if (filter === 'resolved') {
      whereClauses.push(`status IN ('closed', 'resolved', 'dismissed', 'withdrawn')`);
    } else if (filter === 'overdue') {
      whereClauses.push(
        `severity = 'high' AND DATEDIFF(CURRENT_DATE, filing_date) > 30`
      );
    }

    const orderByClause = sortBy
      ? sortBy === 'age'
        ? 'ORDER BY DATEDIFF(CURRENT_DATE, filing_date) DESC'
        : sortBy === 'closureTime'
        ? 'ORDER BY DATEDIFF(closed_at, filing_date) ASC'
        : `ORDER BY ${sortBy}`
      : '';
    console.log(`WHERE clauses: ${whereClauses.join(' AND ')}`);
    const cases = await db.query(
      `
      SELECT *
      FROM complaints
      WHERE ${whereClauses.join(' AND ')}
      ${orderByClause}
      LIMIT 100
    `,
      params
    );


    // Compute summary counts
    const [totalCount] = await db.query(`SELECT COUNT(*) as total FROM complaints WHERE ${whereClauses.join(' AND ')}`, params);
    
    const byCategory = await db.query(
      `
      SELECT 
          jt.name AS category, 
          COUNT(*) AS count,
          ROUND(COUNT(*) / (SELECT COUNT(*) FROM complaints) * 100, 1) AS percentage
      FROM complaints,
      JSON_TABLE(categories, '$[*]' COLUMNS (
          id VARCHAR(50) PATH '$.id',
          name VARCHAR(100) PATH '$.name'
      )) AS jt
      WHERE ${whereClauses.join(' AND ')}
      GROUP BY jt.name
      ORDER BY count DESC;
      `, params
    );

    // --- Complaints by Age ---
    const byAge = await db.query(
      `
      SELECT 
        CASE 
          WHEN DATEDIFF(CURRENT_DATE, filing_date) BETWEEN 0 AND 7 THEN '0-7 days'
          WHEN DATEDIFF(CURRENT_DATE, filing_date) BETWEEN 8 AND 15 THEN '8-15 days'
          WHEN DATEDIFF(CURRENT_DATE, filing_date) BETWEEN 16 AND 30 THEN '16-30 days'
          WHEN DATEDIFF(CURRENT_DATE, filing_date) BETWEEN 31 AND 60 THEN '31-60 days'
          ELSE '60+ days'
        END AS ageRange,
        COUNT(*) AS count,
        ROUND(COUNT(*) / (SELECT COUNT(*) FROM complaints) * 100, 1) AS percentage
      FROM complaints
      WHERE ${whereClauses.join(' AND ')}
      GROUP BY ageRange
      ORDER BY ageRange;
      `, params
    );

    // --- Complaints by Location ---
    const byLocation = await db.query(
      `
      SELECT 
          incident_location AS location,
          COUNT(*) AS count,
          ROUND(COUNT(*) / (SELECT COUNT(*) FROM complaints) * 100, 1) AS percentage
      FROM complaints
      WHERE ${whereClauses.join(' AND ')}
      GROUP BY incident_location
      ORDER BY count DESC;
      `, params
    );

    // --- Complaints by Closure Time ---
    const byClosureTime = await db.query(
      `
      SELECT 
        CASE 
          WHEN DATEDIFF(closed_at, filing_date) BETWEEN 0 AND 15 THEN '0-15 days'
          WHEN DATEDIFF(closed_at, filing_date) BETWEEN 16 AND 30 THEN '16-30 days'
          WHEN DATEDIFF(closed_at, filing_date) BETWEEN 31 AND 60 THEN '31-60 days'
          ELSE '60+ days'
        END AS timeRange,
        COUNT(*) AS count,
        ROUND(COUNT(*) / (SELECT COUNT(*) FROM complaints WHERE closed_at IS NOT NULL) * 100, 1) AS percentage
      FROM complaints
      WHERE ${whereClauses.join(' AND ')} and closed_at IS NOT NULL
      GROUP BY timeRange
      ORDER BY timeRange;
      `, params
    );

    return {
      summary: {
        total: totalCount.total,
        byCategory,
        byAge,
        byLocation,
        byClosureTime,
      },
      cases,
      stats: {
        avgClosureTime: 34,
        slaCompliance: 87,
        escalationRate: 12,
      }
    };
  });
