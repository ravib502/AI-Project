import { Routes } from '@angular/router';

// Components
import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { MainLayoutComponent } from './layouts/main-layout/main-layout.component';
import { HomeComponent } from './home/home.component';
import { RequirementGatheringComponent } from './requirement-gathering/requirement-gathering.component';
import { PreviewDownloadComponent } from './preview-download/preview-download.component';
import { ProvisioningComponent } from './provisioning/provisioning.component';
import { AdminDashboardComponent } from './admin-dashboard/admin-dashboard.component';
import { ProvisioningCategoryComponent } from './provisioning-category/provisioning-category.component';
import { DevelopementComponent } from './developement/developement.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { TestingComponent } from './testing/testing.component';
import { UserDashboardComponent } from './user-dashboard/user-dashboard/user-dashboard.component';
import { EwsPackagingComponent } from './EWS/ews-packaging/ews-packaging.component';
import { authGuard } from './auth.guard';

export const routes: Routes = [
    // Public routes
    { path: '', component: LoginComponent },
    { path: 'login', component: LoginComponent },
    { path: 'register', component: RegisterComponent },
    { path: 'forgot-password', component: ForgotPasswordComponent },
    { path: 'reset-password', component: ResetPasswordComponent },

    // Protected routes under MainLayout
    {
        path: '',
        component: MainLayoutComponent,
        canActivate: [authGuard], // Add your auth guard here if needed
        children: [
            { path: '', redirectTo: 'home', pathMatch: 'full' },
            { path: 'home', component: HomeComponent },
            { path: 'requirements', component: RequirementGatheringComponent },
            { path: 'preview-download', component: PreviewDownloadComponent },
            { path: 'provisioning', component: ProvisioningComponent },
             { path: 'ews-packaging', component: EwsPackagingComponent },
            { path: 'admin-dashboard', component: AdminDashboardComponent },
            { path: 'user-dashboard', component:UserDashboardComponent},
            { path: 'provisioning-category', component: ProvisioningCategoryComponent },
            { path: 'developement', component: DevelopementComponent },
            { path: 'testing', component: TestingComponent }
        ],
    },
];
