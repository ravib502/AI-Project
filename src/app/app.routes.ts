// filepath: c:\Users\grangavajjula\source\repos\Bundled-Evoke-Framework-Demo\src\app\app.routes.ts
import { Routes } from '@angular/router';
import { authGuard } from './auth.guard'; // Import the guard
import { RequirementGatheringComponent } from './requirement-gathering/requirement-gathering.component';
import { HomeComponent } from './home/home.component';
import { PreviewDownloadComponent } from './preview-download/preview-download.component';
import { ProvisioningComponent } from './provisioning/provisioning.component';
import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { AdminDashboardComponent } from './admin-dashboard/admin-dashboard.component';
import { DevelopementComponent } from './developement/developement.component';
import { ProvisioningCategoryComponent } from './provisioning-category/provisioning-category.component';
import { HeaderComponent } from './header/header.component';

export const routes: Routes = [
    { path: '', component: LoginComponent },
    { path: 'home', component: HomeComponent },
    { path: 'requirement-gathering', component: RequirementGatheringComponent },
    { path: 'preview-download', component: PreviewDownloadComponent },
    { path: 'provisioning', component: ProvisioningComponent },
    { path: 'login', component: LoginComponent },
    { path: 'register', component: RegisterComponent } ,
    { path: 'forgot-password', component: ForgotPasswordComponent } ,
    { path: 'admin-dashboard', component: AdminDashboardComponent } ,
    { path: 'provisioning-category', component: ProvisioningCategoryComponent } ,
    { path: 'developement', component: DevelopementComponent } ,
    {   path: 'header', component: HeaderComponent } ,
];

