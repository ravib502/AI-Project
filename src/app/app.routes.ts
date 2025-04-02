// filepath: c:\Users\grangavajjula\source\repos\Bundled-Evoke-Framework-Demo\src\app\app.routes.ts
import { Routes } from '@angular/router';
import { RequirementGatheringComponent } from './requirement-gathering/requirement-gathering.component';
import { HomeComponent } from './home/home.component';
import { PreviewDownloadComponent } from './preview-download/preview-download.component';
import { ProvisioningComponent } from './provisioning/provisioning.component';
import { LoginComponent } from './login/login.component';
import { ProjectManagementComponent } from './project-management/project-management.component';
import { RegisterComponent } from './register/register.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { AdminDashboardComponent } from './admin-dashboard/admin-dashboard.component';

export const routes: Routes = [
    { path: '', component: LoginComponent },
    { path: 'home', component: HomeComponent },
    { path: 'requirement-gathering', component: RequirementGatheringComponent },
    { path: 'preview-download', component: PreviewDownloadComponent },
    { path: 'provisioning', component: ProvisioningComponent },
    { path: 'login', component: LoginComponent },
    { path: 'register', component: RegisterComponent } ,
    { path: 'forgot-password', component: ForgotPasswordComponent } ,
    { path: 'Project-Management', component: ProjectManagementComponent } ,
    { path: 'admin-dashboard', component: AdminDashboardComponent } 
];

