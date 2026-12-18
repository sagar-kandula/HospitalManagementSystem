import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Patients } from './patients';
import { PatientService } from '../services/patient';
import { Auth } from '../services/auth';

describe('Patients', () => {
  let component: Patients;
  let fixture: ComponentFixture<Patients>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Patients],
      providers: [
        { provide: PatientService, useValue: { getPatients: () => of([]) } },
        { provide: Auth, useValue: { getRole: () => 'Admin' } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Patients);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
