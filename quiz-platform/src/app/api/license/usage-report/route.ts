import { NextRequest, NextResponse } from 'next/server';
import { ProfessionalLicenseService } from '@/lib/professionalLicenseService';

const licenseService = ProfessionalLicenseService.getInstance();

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const licenseId = url.searchParams.get('licenseId');
    const startDate = url.searchParams.get('startDate');
    const endDate = url.searchParams.get('endDate');

    if (!licenseId) {
      return NextResponse.json(
        { error: 'Missing required parameter: licenseId' },
        { status: 400 }
      );
    }

    const start = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const end = endDate || new Date().toISOString();

    const usageReport = await licenseService.generateUsageReport(licenseId, start, end);

    return NextResponse.json({
      success: true,
      report: usageReport
    });

  } catch (error) {
    console.error('Usage report generation error:', error);
    
    if (error instanceof Error && error.message === 'License not found') {
      return NextResponse.json(
        { 
          error: 'License not found',
          success: false
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { 
        error: 'Internal server error during report generation',
        success: false
      },
      { status: 500 }
    );
  }
}
