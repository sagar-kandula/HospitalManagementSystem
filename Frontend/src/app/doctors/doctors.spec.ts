import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, Subject, of, throwError } from 'rxjs';
import { Doctors } from './doctors';
import { DoctorService, type Doctor, type DoctorRequest } from '../services/doctor';

const existingDoctors: Doctor[] = Array.from({ length: 6 }, (_, index) => ({
  doctorId: index + 1,
  name: `Doctor ${index + 1}`,
  specialization: 'General Medicine',
  experience: index,
  phone: `555010${index}`,
  email: `doctor${index + 1}@example.com`
}));

describe('Doctors', () => {
  let component: Doctors;
  let fixture: ComponentFixture<Doctors>;
  let doctorsResponse: Observable<Doctor[]>;
  let addedDoctors: DoctorRequest[];
  let updatedDoctors: Doctor[];
  let deletedDoctorIds: number[];

  beforeEach(async () => {
    doctorsResponse = of(existingDoctors);
    addedDoctors = [];
    updatedDoctors = [];
    deletedDoctorIds = [];

    const service: Pick<DoctorService, 'getDoctors' | 'addDoctor' | 'updateDoctor' | 'deleteDoctor'> = {
      getDoctors: () => doctorsResponse,
      addDoctor: (doctor) => {
        addedDoctors.push(doctor);
        return of('Doctor added successfully!');
      },
      updateDoctor: (doctor) => {
        updatedDoctors.push(doctor);
        return of('Doctor updated successfully!');
      },
      deleteDoctor: (id) => {
        deletedDoctorIds.push(id);
        return of(undefined);
      }
    };

    await TestBed.configureTestingModule({
      imports: [Doctors],
      providers: [{ provide: DoctorService, useValue: service }]
    }).compileComponents();

    fixture = TestBed.createComponent(Doctors);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads and renders every doctor returned by the API', () => {
    expect(component.isLoading).toBe(false);
    expect(component.doctors).toHaveLength(6);
    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(6);
  });

  it('keeps the loading indicator active until the doctors response arrives', () => {
    const response = new Subject<Doctor[]>();
    doctorsResponse = response;

    component.loadDoctors();

    expect(component.isLoading).toBe(true);
    response.next(existingDoctors);
    response.complete();
    expect(component.isLoading).toBe(false);
    expect(component.doctors).toHaveLength(6);
  });

  it('validates email and experience against the API constraints', () => {
    component.doctor = {
      name: 'Dr New',
      specialization: 'Cardiology',
      experience: 0,
      phone: '5550100',
      email: 'not-an-email'
    };

    expect(component.isValidForm()).toBe(false);
    component.doctor.email = 'doctor@example.com';
    expect(component.isValidForm()).toBe(true);
    component.doctor.experience = 61;
    expect(component.isValidForm()).toBe(false);
  });

  it('posts trimmed doctor details when adding a doctor', () => {
    component.doctor = {
      name: '  Dr New  ',
      specialization: ' Cardiology ',
      experience: 0,
      phone: ' 5550100 ',
      email: ' doctor@example.com '
    };

    component.saveDoctor();

    expect(addedDoctors).toEqual([{
      name: 'Dr New',
      specialization: 'Cardiology',
      experience: 0,
      phone: '5550100',
      email: 'doctor@example.com'
    }]);
    expect(component.isSaving).toBe(false);
  });

  it('sends the selected ID when editing and deletes the selected doctor', () => {
    component.editDoctor(existingDoctors[0]);
    component.saveDoctor();

    expect(updatedDoctors[0].doctorId).toBe(existingDoctors[0].doctorId);

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    component.deleteDoctor(existingDoctors[0]);

    expect(deletedDoctorIds).toEqual([existingDoctors[0].doctorId]);
    vi.restoreAllMocks();
  });

  it('ends loading and shows an error when the doctors request fails', () => {
    doctorsResponse = throwError(() => new HttpErrorResponse({ status: 503 }));

    component.loadDoctors();

    expect(component.isLoading).toBe(false);
    expect(component.loadError).toContain('HTTP 503');
    expect(component.doctors).toHaveLength(6);
  });
});
