import { NextRequest, NextResponse } from 'next/server';
import { ProfessionalLicenseService } from '@/lib/professionalLicenseService';

const licenseService = ProfessionalLicenseService.getInstance();

// Validate license endpoint
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { licenseKey, organizationId, userId, requestedFeature, ipAddress, userAgent } = body;

    if (!licenseKey || !organizationId || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields: licenseKey, organizationId, userId' },
        { status: 400 }
      );
    }

    const validationResult = await licenseService.validateLicense(licenseKey, {
      userId,
      organizationId,
      ipAddress,
      userAgent,
      requestedFeature
    });

    return NextResponse.json({
      success: true,
      validation: validationResult
    });

  } catch (error) {
    console.error('License validation error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error during license validation',
        success: false
      },
      { status: 500 }
    );
  }
}

// Get license information
export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const licenseKey = url.searchParams.get('licenseKey');
    const organizationId = url.searchParams.get('organizationId');

    if (!licenseKey || !organizationId) {
      return NextResponse.json(
        { error: 'Missing required parameters: licenseKey, organizationId' },
        { status: 400 }
      );
    }

    // In a real implementation, this would fetch from database
    // For now, return a mock validation
    const mockValidation = await licenseService.validateLicense(licenseKey, {
      userId: 'api-user',
      organizationId,
      requestedFeature: 'license_information'
    });

    return NextResponse.json({
      success: true,
      license: mockValidation.license,
      validation: mockValidation
    });

  } catch (error) {
    console.error('License information error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        success: false
      },
      { status: 500 }
    );
  }
}
